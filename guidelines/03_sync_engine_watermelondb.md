# Local-First Sync Engine (WatermelonDB client)

## Backend model
Every mutation to a `Room` or `Message` that matters for sync writes a row
to `ChangeLog`:

```
ChangeLog {
  id: bigint (monotonic, this IS the cursor)
  model_type: "room" | "message"
  object_id: int
  room_id: int
  change_type: "create" | "update" | "delete"
  payload: JSON | null   # full serialized object; null on delete
  user_ids_affected: [int]  # who should see this row
  created_at: datetime
}
```

The `id` field is the sync cursor — it's a `BigAutoField`, strictly
increasing, and is indexed. Client stores "last synced ChangeLog id" and
asks the server for everything with `id > cursor` where
`user_ids_affected` contains the current user.

**This endpoint is currently broken server-side (see README).** Build the
client sync engine against this contract now, but don't expect `/sync/` to
return data until the backend fix lands.

## WatermelonDB schema (client)

Suggested local tables:

### `rooms`
| column | type | notes |
|---|---|---|
| server_id | number | maps to backend `Room.id` |
| name | string | resolved display name (private-room logic applied) |
| description | string | |
| image_url | string, optional | |
| type | string | `group` \| `private` |
| updated_at | number (timestamp) | |

### `messages`
| column | type | notes |
|---|---|---|
| server_id | number, optional | null until server ack |
| local_uuid | string | client-generated, used for optimistic dedupe |
| room_id | number | FK to `rooms.server_id` |
| sender_id | number | |
| type | string | text/image/file/video |
| body | string, optional | |
| metadata | json | |
| timestamp | number | |
| sync_state | string | `pending` \| `synced` \| `failed` |

### `room_members` (or embed as JSON array on `rooms` if membership churn is low)
| column | type | notes |
|---|---|---|
| room_id | number | |
| user_id | number | |

### `sync_state` (single row, or key-value table)
| column | type | notes |
|---|---|---|
| key | string | e.g. `sync_cursor` |
| value | string | **Store the DRF cursor token string** (base64-encoded, from the `next` URL's `cursor` query param) — NOT a raw integer `id`. `ChangeLogSerializer` does not expose the `id` field, so the raw changelog ID is unavailable from the response body. |

## Applying a ChangeLog row locally
For each `ChangeLog` row (whether it arrives via `/sync/` pull or via a live
`notification` WS event's `sync_meta`-derived data), apply this logic:

1. **Idempotency key**: `(model_type, object_id, change_type)` is not fully
   unique (an object can be updated multiple times), so instead use the
   ChangeLog `id` itself as the true idempotency key when pulling via
   `/sync/`. For live WS events, there is no ChangeLog id in the
   `notification` payload — reconcile by object identity + a "last applied
   timestamp per object" check (only apply if incoming data is newer than
   what's stored, using `updated_at`/`timestamp` fields on the payload,
   not wall-clock arrival time).
2. **create**: upsert (insert if not exists — a create might arrive twice:
   once optimistically from the user's own action, once from the
   ChangeLog/WS echo).
3. **update**: upsert with the given `payload` (full object) — last-write-wins
   by the object's own `updated_at`.
4. **delete**: soft-delete or hard-delete the local row by `object_id` +
   `model_type`. `payload` will be `null` — don't expect field data, only
   `object_id`/`room_id` for routing.
5. Always advance `last_changelog_id` to `max(local cursor, row.id)` **only**
   when pulling from `/sync/` (since only that path guarantees ordering and
   completeness). Live WS events update rows but should **not** advance the
   sync cursor, to avoid silently skipping a gap if a WS event was missed
   during a brief disconnect.

## Reconnection flow (critical for correctness)
1. App backgrounds or socket drops.
2. On reconnect: **before** processing any new live WS events, run a
   `/sync/` pull from `last_changelog_id` to catch up on anything missed
   while disconnected.
3. Only after the backlog is drained, resume applying live WS
   `notification`/`chat_message` events normally.
4. If `/sync/` pull fails or the endpoint 500s (current known state), fall
   back to a full re-fetch of open rooms' latest messages via
   `GET /rooms/{id}/messages/` for a bounded staleness window — this is a
   degraded-mode fallback, not a permanent substitute for cursor sync.

## Optimistic send flow (outgoing messages)
1. Insert a local `messages` row immediately with `sync_state: "pending"`
   and a `local_uuid`.
2. Send the `chat_message` WS frame.
3. On `ack` (`{ type: "ack", message_id }`), match by the pending row (FIFO
   per room is usually sufficient given a single active socket per client,
   but prefer echoing `local_uuid` from client → server → ack if the
   backend can be extended to support it — **flag this to backend team**,
   current `ack` only contains `message_id`, no client-side correlation id).
4. On the same `chat_message` fan-out event arriving with matching sender +
   room + body/timestamp proximity, reconcile into the same row rather than
   inserting a duplicate.
5. On socket error/timeout without ack within N seconds, mark
   `sync_state: "failed"` and allow manual retry (re-send same
   `local_uuid`).

## Multi-device note
Because presence is per-user (not per-device) and the WS group is
`user_{id}` (fans out to **all** of a user's connected devices), a message
sent from Device A will also arrive back at Device A via the same
`chat_message` fan-out. The optimistic-send dedupe logic above must handle
"this event is actually my own echo," not just "another device's message."
