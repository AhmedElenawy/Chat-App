# WebSocket Protocol Reference

Endpoint: `ws/user/connection/` (see `routing.py`) → `NotificationConsumer`

Architecture: **one Channels group per user** (`user_{id}`), not per room.
Every message/event fans out individually to each affected member's personal
group. There is no per-room group to join/leave.

## Connection lifecycle
- On connect: server resolves `self.scope['user']`. If anonymous, connection
  is closed with code `4001`. Client must re-trigger the login flow on `4001`.
- **Auth mechanism — CONFIRMED** (`backend/middleware.py` `JWTMiddlewareStack`):
  Attach the JWT access token as a URL query parameter:
  ```
  ws://<host>/ws/user/connection/?token=<JWT_ACCESS_TOKEN>
  ```
  The middleware reads `scope['query_string']`, parses the `token` param,
  validates it with SimpleJWT's `UntypedToken`, and resolves `scope['user']`
  via an async DB lookup. No custom header or cookie is needed.
- On connect, server marks the user "online" in cache for 60s TTL.
- Client must send a `ping` frame periodically (**well under 60s**, e.g.
  every 30–40s) to keep presence alive:
  ```json
  { "type": "ping" }
  ```
  No response is sent for pings.
- On disconnect, the server does **not** immediately clear the online flag
  (intentional — avoids flapping across multi-device reconnects). Presence
  degrades naturally via the 60s TTL.

## Client → Server messages

### Send a chat message
```json
{
  "type": "chat_message",
  "message": {
    "room": 12,
    "type": "text",
    "body": "hello",
    "metadata": {}
  }
}
```
Validation mirrors `MessageSerializer` (see API reference doc). On success,
sender receives an `ack`; all room members (including sender) receive a
`chat_message` event.

## Server → Client messages

### Ack (only to the sender, after successful send)
```json
{ "type": "ack", "message_id": 55 }
```

### Error
```json
{ "error": "Invalid JSON" }
```
or
```json
{ "error": "Invalid message format" }
```
or a serializer error object (for validation failures on `chat_message`).

### Incoming chat message (fanned out to every member's `user_{id}` group)
```json
{
  "type": "chat_message",
  "message": { /* full Message object, see API reference */ }
}
```
This is delivered to **all room members, including the sender's own other
devices** — client must dedupe against the message it already optimistically
inserted locally (match by a client-generated temp id → server id, or by
checking `sender.id == currentUser.id` and reconciling with the pending
optimistic row).

### Event notification (room membership changes, deletes, friend events, etc.)
```json
{
  "type": "notification",
  "action": "added_to_room | users_added_to_room | removed_from_room | users_removed_from_room | room_updated | delete_room | delete_message | update_message | friend_request | friend_delete",
  "data": { /* event-specific payload, see below */ }
}
```

This is the single most important envelope for driving local sync, because
`utils.notify_user()` also writes a matching `ChangeLog` row for most of
these — meaning **the same change arrives twice**: once live over the
socket (`notification`), and once later via `/sync/` if the client was
offline. The client sync engine (`03_sync_engine_watermelondb.md`) must be
idempotent on `(model_type, object_id, change_type)`-ish identity, not
purely additive.

#### `data` payload per action
| action | data shape |
|---|---|
| `added_to_room` | `{ "room": <Room> }` — sent to newly added members |
| `users_added_to_room` | `{ "room": <Room>, "added_users": [<User>] }` — sent to existing members |
| `removed_from_room` | `{ "room_id": <id> }` — sent to removed members |
| `users_removed_from_room` | `{ "room_id": <id>, "removed_users": [<user ids>] }` — sent to remaining members |
| `room_updated` | `{ "room": <Room> }` |
| `delete_room` | `{ "room_id": <id>, "user": <User who deleted> }` |
| `delete_message` | `{ "message_id": <id>, "user": <User>, "room": <Room> }` |
| `update_message` | `{ "user": <User>, "room": <Room>, "message": <Message> }` |
| `friend_request` | `{ "room": <Room>, "user": <User who initiated> }` |
| `friend_delete` | `{ "user": <User who removed>, "room_id": <id> }` |

Note: private rooms (`type: "private"`) never trigger `room_updated`,
`added_to_room`, etc. — those signals explicitly skip private rooms except
where noted (friend request/delete flows manage private rooms directly).

## Push notifications (background/offline fallback)
When a target user is not marked online in cache, the backend enqueues an
FCM push (via Celery) instead of/in addition to the websocket send. The FCM
payload is a **trimmed** version of the full event (no full `record`/message
body — just enough to route: `room_id`, `object_id`/`id`, a title, and a
short body string). On receiving a push, the RN client should:
1. Not trust the push payload for full content.
2. On app foreground/tap, trigger a sync fetch (`/chat/sync/` once fixed, or
   re-fetch the relevant room's messages) to reconcile actual state.
