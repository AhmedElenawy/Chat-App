# REST API Reference

Base path: **no prefix** — both `authentication` and `chat` apps are mounted at
root in `backend/urls.py` (e.g. `/rooms/`, `/auth/token/`, not `/chat/rooms/`).
All REST calls require `Authorization: Bearer <JWT_ACCESS_TOKEN>` header.

---

## Rooms — `/chat/rooms/` (DRF `ModelViewSet`, router-based)

| Method | Path | Action | Notes |
|---|---|---|---|
| GET | `/rooms/` | list | Rooms the current user is a member of, ordered by `-updated_at` |
| POST | `/rooms/` | create | Creates room, auto-adds creator as member, writes a `ChangeLog` CREATE row |
| GET | `/rooms/{id}/` | retrieve | |
| PATCH/PUT | `/rooms/{id}/` | update | Triggers `room_notification` signal → pushes `room_updated` to all members (private rooms excluded) |
| DELETE | `/rooms/{id}/` | destroy | Notifies all members with `delete_room` event before responding |
| POST | `/rooms/{id}/join/` | custom action | Adds current user to `members` |
| POST | `/rooms/{id}/leave/` | custom action | Removes current user from `members` |
| POST | `/rooms/{id}/add_remove_members/` | custom action | Body: `{ "members_list": [ids], "action": "add" \| "remove" }` |

### Room object shape
```json
{
  "id": 12,
  "name": "string",
  "description": "string",
  "image": "url or null",
  "type": "group | private",
  "members": [ { "id": 1, "first_name": "", "last_name": "", "image": "", "phone_number": "", "description": "" } ]
}
```
**Important client-side detail:** for `type == "private"` rooms, the
serializer overrides `name` and `image` server-side to represent the *other*
member (not the room's literal name/image) — but only when the request has
an authenticated user in context. If you ever consume raw `Room` data from a
Channels event where serialization context lacks `request.user`, apply the
same "other member" logic client-side to render private-room names.

---

## Messages — `/chat/rooms/{room_id}/messages/`

| Method | Path | Notes |
|---|---|---|
| GET | `/rooms/{room_id}/messages/` | Paginated list, `-timestamp` order, only if requesting user is a room member |
| PUT/PATCH | `/rooms/{room_id}/messages/{pk}/` | Only sender may edit (`IsSenderOrReadOnly`); triggers `update_message` notify |
| DELETE | `/rooms/{room_id}/messages/{pk}/` | Only sender; triggers `delete_message` notify |

Note: message **creation** happens over the WebSocket, not REST — see
`02_websocket_protocol.md`.

### Message object shape
```json
{
  "id": 55,
  "room": 12,
  "sender": { "id": 1, "first_name": "", "last_name": "", "image": "", "phone_number": "", "description": "" },
  "type": "text | image | file | video",
  "body": "string or null",
  "timestamp": "iso8601",
  "metadata": { "url": "", "width": 0, "height": 0, "filename": "", "size": 0 }
}
```
`metadata` fields are only required depending on `type` (see validation
rules below) — client should only send the relevant subset.

### Message validation rules (mirror client-side before sending)
- `type: "text"` → `body` required, non-empty after trim
- `type: "image"` → `metadata.url`, `metadata.width`, `metadata.height` required
- `type: "file"` → `metadata.url`, `metadata.filename`, `metadata.size` required
- `type: "video"` → `metadata.url` required

---

## Media upload — `POST /chat/media/upload/`
`multipart/form-data`, field name `file`. Returns:
```json
{ "metadata": { "url": "...", "width": 0, "height": 0, "filename": "...", "size": 0 } }
```
Client flow: upload file first to get `metadata`, then send a `chat_message`
WS frame with `type: "image"/"file"/"video"` and that `metadata` blob.
`width`/`height` will be `null` for non-images.

---

## Friends

| Method | Path | Notes |
|---|---|---|
| GET | `/friends/` | List current user's friends |
| POST | `/friends/` | Body: `{ "method": "id\|email\|phone", "id"/"email"/"phone": value }`. Creates a private room + friendship, notifies both users |
| DELETE | `/friends/{pk}/delete/` | Removes friendship + deletes the private room. **Has a known TOCTOU race server-side — see README.** |

---

## FCM device registration — `POST /chat/FCMDevice/token/`
Body:
```json
{ "registration_token": "string", "device_type": "android | ios" }
```
Upserts by `registration_token`. Call this on app start / token refresh
(standard Firebase token rotation), and whenever the push token changes.

---

## Sync — `GET /sync/`
**Currently broken server-side — see README "Known backend issues."**
Intended contract (once fixed), paginated via `ChangeLogPagination`
(`CursorPagination`, page_size 20, ascending by `id`):
```json
{
  "model_type": "room | message",
  "object_id": 1,
  "room_id": 1,
  "change_type": "create | update | delete",
  "payload": { /* full serialized object, or null for deletes */ }
}
```
**Cursor mechanism — CONFIRMED**: DRF `CursorPagination` encodes the cursor as
a base64 token in the `cursor` query parameter. **Do not construct `?after_id=`
manually** — always follow the `next` URL in the paginated response.

Note: the `ChangeLogSerializer` does NOT include the `id` field. The client
cannot store a raw changelog ID from the response body; it must persist the
encoded DRF cursor string from the `next` link instead.
