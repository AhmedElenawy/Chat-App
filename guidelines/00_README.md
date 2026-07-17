# Leado React Native Client — Agent Build Guide

This folder is the spec for building the React Native client for **Leado**, a
Django Channels chat/social app with a local-first offline sync layer.

Read these files **in order** before writing code:

1. `01_api_reference.md` — REST endpoints, request/response shapes
2. `02_websocket_protocol.md` — real-time message frames over the
   `NotificationConsumer` socket
3. `03_sync_engine_watermelondb.md` — the local-first sync architecture
   (ChangeLog cursor pattern) and how the RN client must implement it with
   WatermelonDB
4. `04_agent_task_checklist.md` — **comprehensive build plan**: 7 ordered phases
   (Bootstrap → Data Layer → REST → WebSocket → UI → Push → Hardening),
   pre-resolved decisions table, open flags, pre-ship gates, and cross-references
   to `design.md` and `05_engineering_stack.md` on every task
5. `05_engineering_stack.md` — **authoritative** full backend tech-stack
   reference derived from reading the source code directly: confirmed URL map,
   resolved WS auth mechanism, all data models, pagination internals,
   `notify_user` flow, signals, env vars, and known issues

## Ground truth
The backend source (`consumers.py`, `models.py`, `serializers.py`,
`signals.py`, `tasks.py`, `utils.py`, `views.py`, `urls.py`, `routing.py`) is
the actual implementation these docs describe. If anything in these docs
seems to conflict with the backend source, **the backend source wins** —
flag the discrepancy instead of guessing.

## Known backend issues (do not silently work around in the client)
These are backend-side bugs. The RN client should not try to paper over
them; if they cause visible client bugs, surface them so the backend gets
fixed:

- **`SyncView.get_queryset` is broken.** It's defined as
  `get_queryset(self, request)`, but DRF's `ListAPIView` calls
  `self.get_queryset()` with zero arguments, and the method never returns
  its queryset anyway. As it stands, `GET /chat/sync/` will raise a
  `TypeError` server-side. Treat `/sync/` as **not yet functional** until
  the backend fixes this — the agent should still build the client sync
  engine against the documented contract, but expect this endpoint to 500
  until patched.
- **Postgres `user_ids_affected__contains` filter** on `ChangeLog` is
  unverified for correctness with the current GIN index setup — sync
  pagination behavior around this needs backend confirmation before the
  client leans on it heavily for correctness (e.g. don't assume gapless
  cursors yet).
- **`FriendDeleteView` has a TOCTOU race**: another request could delete the
  same friendship between the `.exists()` check and the `.remove()` call.
  Client-side, treat "unfriend" as fire-and-forget/idempotent — don't block
  UI state on it being guaranteed atomic, and handle a 404 on retry
  gracefully.
- **Multi-device presence**: `user_online_{id}` cache key doesn't
  distinguish devices. If a user has 2+ devices, the online/offline signal
  used to decide push-vs-websocket is coarse (one device closing doesn't
  mark user offline as long as another device pings). Don't build any RN
  feature that assumes precise per-device online state.

## Tech assumptions for the client
- React Native + WatermelonDB (local-first, offline-capable)
- WebSocket client via a background-safe library (e.g. `react-native-websocket`
  or a hand-rolled reconnecting socket) talking to
  `ws/user/connection/`
- Auth — **CONFIRMED from source**:
  - REST calls: `Authorization: Bearer <access_token>` header (SimpleJWT).
  - WS connection: JWT passed as **query param** `?token=<access_token>` —
    handled by `JWTMiddlewareStack` in `backend/middleware.py`. No header or
    cookie is needed for the WebSocket handshake.
  - WS close code `4001` = unauthenticated; client must force re-login.
  - See `05_engineering_stack.md` §Authentication for full details.
