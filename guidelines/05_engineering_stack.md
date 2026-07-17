# Engineering Stack Reference

> **Source of truth**: Every fact in this document was read directly from the backend
> source code. If this doc conflicts with the code, the code wins — flag the discrepancy.

---

## Backend Overview

| Layer | Technology | Version / Notes |
|---|---|---|
| Language | Python | — |
| Web framework | Django | 6.0.6 |
| Async / ASGI | Daphne + Django Channels | ASGI_APPLICATION = `backend.asgi.application` |
| REST API | Django REST Framework (DRF) | `rest_framework` |
| API schema / docs | drf-spectacular | Swagger at `/api/docs/`, Redoc at `/api/redoc/` |
| WebSocket broker | channels_redis | Redis DB 0 (`redis://127.0.0.1:6379/0`) |
| Cache / presence | django-redis | Redis DB 1 (`redis://127.0.0.1:6379/1`) |
| Database | PostgreSQL | `django.db.backends.postgresql` |
| Task queue | Celery + Redis | `@shared_task`, broker implied via Redis |
| Push notifications | Firebase Admin SDK | `firebase_admin.messaging.MulticastMessage` |
| Auth — REST | SimpleJWT | Access 60 min, Refresh 7 days |
| Auth — WebSocket | Custom `JWTMiddlewareStack` | **Query-param** `?token=<JWT>` |
| Auth — Social | Google OAuth | `GoogleAuthView` |
| Auth — OTP | Custom OTP flow | SMS/Email OTP via `GenerateOTPView` / `VerifyOTPView` |
| CORS | django-cors-headers | `CORS_ALLOW_ALL_ORIGINS = True` in dev |
| Config | python-decouple | `.env` file at `backend/.env` |
| Media storage | Django default storage | Local disk, served at `/media/` in DEBUG |
| Phone numbers | django-phonenumber-field | `PhoneNumberField` on `User` model |

---

## URL Map (no prefix — both apps mounted at root)

### Authentication — no prefix

| Method | Path | View | Notes |
|---|---|---|---|
| POST | `/users/register/` | `RegisterView` | |
| GET/PATCH | `/users/me/` | `ProfileView` | |
| POST | `/auth/token/` | `LoginView` | Returns JWT pair |
| POST | `/auth/token/refresh/` | `TokenRefreshView` | SimpleJWT built-in |
| POST | `/auth/logout/` | `LogoutView` | Blacklists refresh token |
| POST | `/auth/google/` | `GoogleAuthView` | Google OAuth |
| POST | `/auth/otp/` | `GenerateOTPView` | |
| POST | `/auth/otp/verify/` | `VerifyOTPView` | |
| POST | `/auth/passwords/reset/` | `ResetPasswordView` | |
| POST | `/auth/accounts/activate/` | `ActivateAccountView` | |

### Chat — no prefix

| Method | Path | View | Notes |
|---|---|---|---|
| GET | `/rooms/` | `RoomView.list` | Members-only rooms, `-updated_at` |
| POST | `/rooms/` | `RoomView.create` | Creates room + adds creator + ChangeLog CREATE |
| GET | `/rooms/{id}/` | `RoomView.retrieve` | |
| PATCH/PUT | `/rooms/{id}/` | `RoomView.update` | Triggers `room_notification` signal |
| DELETE | `/rooms/{id}/` | `RoomView.destroy` | Notifies all members before delete |
| POST | `/rooms/{id}/join/` | `RoomView.join` | `Room.objects.all()` queryset (not members-filtered) |
| POST | `/rooms/{id}/leave/` | `RoomView.leave` | |
| POST | `/rooms/{id}/add_remove_members/` | `RoomView.add_remove_members` | Body: `{members_list, action}` |
| GET | `/rooms/{room_id}/messages/` | `MessagesViewSet.list` | Paginated, `-timestamp` |
| PUT/PATCH | `/rooms/{room_id}/messages/{pk}/` | `MessagesViewSet.update` | Sender only |
| DELETE | `/rooms/{room_id}/messages/{pk}/` | `MessagesViewSet.destroy` | Sender only |
| POST | `/media/upload/` | `MediaUploadView` | `multipart/form-data`, field `file` |
| GET | `/friends/` | `FriendsView.get` | `request.user.friends.all()` |
| POST | `/friends/` | `FriendsView.post` | `{method, id/email/phone}` |
| DELETE | `/friends/{pk}/delete/` | `FriendDeleteView.delete` | |
| POST | `/FCMDevice/token/` | `FCMDeviceTokenView` | `{registration_token, device_type}` |
| GET | `/sync/` | `SyncView` | **BROKEN** — see Known Issues |
| GET | `/api/schema/` | SpectacularAPIView | Raw OpenAPI schema |
| GET | `/api/docs/` | SpectacularSwaggerView | Swagger UI |
| GET | `/api/redoc/` | SpectacularRedocView | Redoc UI |
| GET | `/admin/` | Django admin | |

### WebSocket

| Path | Consumer | Notes |
|---|---|---|
| `ws/user/connection/` | `NotificationConsumer` | Auth via `?token=<JWT>` query param |

---

## Authentication — Resolved Details

### REST API
- **Mechanism**: Bearer JWT in `Authorization: Bearer <access_token>` header.
- **Class**: `JWTAuthentication` from `rest_framework_simplejwt`.
- **Token lifetimes**: access = 60 min, refresh = 7 days.
- **Social auth**: `POST /auth/google/` with Google ID token — returns JWT pair.

### WebSocket
- **Mechanism**: JWT passed as URL query parameter `?token=<access_token>`.
  - URL: `ws://<host>/ws/user/connection/?token=<JWT>`
- **Middleware**: `JWTMiddlewareStack` in `backend/middleware.py`.
  - Reads `query_string`, parses `token`, calls `UntypedToken(token)` to verify,
    extracts `user_id` from payload, async-fetches the `User`.
  - On failure -> `scope['user'] = AnonymousUser()`.
- **Close code `4001`**: sent by `NotificationConsumer.connect()` when user is anonymous.
  Client must trap this code and re-trigger the login flow.

> **Previously unknown**: The WS auth mechanism was listed as TBD in earlier docs.
> It is now confirmed: **query param `?token=<JWT>`** via `JWTMiddlewareStack`.

---

## Data Models

### `authentication.User` (custom AbstractUser)
| Field | Type | Notes |
|---|---|---|
| `id` | int (PK) | |
| `username` | str | from AbstractUser |
| `email` | str | from AbstractUser |
| `first_name` | str | |
| `last_name` | str | |
| `description` | TextField, nullable | |
| `image` | ImageField -> `profile_images/`, nullable | |
| `phone_number` | PhoneNumberField, nullable | |
| `friends` | M2M("self", symmetrical=True) | Bilateral friendship |

### `chat.Room`
| Field | Type | Notes |
|---|---|---|
| `id` | int (PK) | |
| `name` | CharField(255) | For private rooms, serializer overrides with other-member's full name |
| `type` | CharField, choices: `group`/`private` | Default `group` |
| `description` | TextField | |
| `image` | ImageField -> `room_images/`, nullable | For private rooms, overrides to other-member's avatar |
| `members` | M2M(User, related_name=`room_members`) | |
| `updated_at` | DateTimeField(auto_now=True) | Updated on message send via `Room.objects.filter().update()` |

### `chat.Message`
| Field | Type | Notes |
|---|---|---|
| `id` | int (PK) | |
| `room` | FK(Room, related_name=`room_messages`) | CASCADE |
| `sender` | FK(User, related_name=`user_messages`) | SET_NULL, nullable |
| `timestamp` | DateTimeField(auto_now_add=True) | |
| `updated_at` | DateTimeField(auto_now=True) | |
| `type` | CharField, choices: `text`/`image`/`file`/`video` | Default `text` |
| `body` | TextField, nullable | |
| `metadata` | JSONField, nullable, default=`{}` | |
| Meta | ordering: `['-timestamp']` | Composite index on `(-timestamp, room)` |

### `chat.FCMDevice`
| Field | Type | Notes |
|---|---|---|
| `id` | int (PK) | |
| `user` | FK(User, related_name=`devices`) | CASCADE |
| `registration_token` | TextField, unique | |
| `device_type` | CharField: `android`/`ios` | |
| `is_active` | BooleanField, default=True | Set False on invalid token response from FCM |
| `created_at` / `updated_at` | DateTimeField | |

### `chat.ChangeLog`
| Field | Type | Notes |
|---|---|---|
| `id` | BigAutoField (PK) | The sync cursor — monotonically increasing |
| `model_type` | CharField: `room`/`message` | |
| `object_id` | IntegerField | Server-side PK of the affected object |
| `room_id` | IntegerField, db_index=True | Denormalised room context |
| `change_type` | CharField: `create`/`update`/`delete` | |
| `payload` | JSONField, nullable | Full serialised object; null on delete |
| `user_ids_affected` | JSONField (list of int) | GIN-indexed for containment queries |
| `created_at` | DateTimeField(auto_now_add=True) | |

---

## Sync — `/sync/` — Confirmed Pagination Mechanism

`ChangeLogPagination` is `CursorPagination` with:
- `page_size = 20`
- `page_size_query_param = 'page_size'`
- `ordering = ('id')` ascending by cursor id

> **Previously unknown**: The cursor query param name was TBD.
> DRF `CursorPagination` uses `cursor` as the default query param name (base64-encoded
> cursor token, not a raw `after_id` integer). The client should NOT manually construct
> an `?after_id=...` query string — instead, follow DRF's `next` link from the paginated
> response, which will contain the encoded `cursor` param.

> **The `get_queryset` bug**: `SyncView.get_queryset(self, request)` takes `request`
> as a positional argument. DRF's `ListAPIView.list()` calls `self.get_queryset()`
> with no arguments -> `TypeError`. The queryset is also never returned (no `return`
> statement). Both must be fixed before `/sync/` is usable:
>
> Fix: remove `request` param, use `self.request`, add `return`:
> ```python
> def get_queryset(self):
>     return ChangeLog.objects.filter(
>         user_ids_affected__contains=[self.request.user.id]
>     ).order_by('id')
> ```

---

## WebSocket — `notify_user` Internals

`utils.notify_user(user_ids, payload)` is called from views and signals. It:
1. Writes a `ChangeLog` row if `payload["sync_meta"]` is present.
2. Sends the **full payload** to each user's Channels group (`user_{id}`) via
   `channel_layer.group_send` (wrapped in `transaction.on_commit` to avoid race
   conditions with the DB write).
3. Checks `cache.get(f"user_online_{user_id}")`. If not online, calls
   `send_push_notification.delay(user_id, fcm_payload)` (Celery task).
4. FCM payload has `sync_meta.record` stripped (set to `None`) and
   `event_data` replaced with just `{room_id, id, object_id}` to stay under 4 KB.

**Important for the client**: The WS envelope for notifications from `notify_user`
uses `type: "event_notification"` at the Channels layer — the consumer's handler
`event_notification(self, event)` re-maps this to:
```json
{ "type": "notification", "action": "<event>", "data": { ... } }
```
So **the client always receives `type: "notification"`**, never `type: "event_notification"`.

---

## Push Notifications (FCM)

- **Task**: `send_push_notification` in `chat/tasks.py`, registered as
  `notifications.tasks.send_push_notification`.
- Fetches all `FCMDevice` rows for `user_id` with `is_active=True` (multi-device).
- Sends `MulticastMessage` with:
  - `notification.title` = `payload['type']` (e.g. `"event_notification"`)
  - `notification.body` = `payload['event']` (e.g. `"delete_message"`)
  - `data` = sanitised flat string map of the whole payload (dict/list values
    are `json.dumps`-ed to strings).
- On failure: if error code is `messaging/invalid-registration-token` or
  `messaging/registration-token-not-registered`, the token row is deleted from
  `FCMDevice`.
- Firebase app is initialised once via `firebase_admin.initialize_app()` with
  no explicit `credentials` argument -> relies on `GOOGLE_APPLICATION_CREDENTIALS`
  env var (Application Default Credentials).

---

## Signals

| Signal | Sender | Trigger | Action |
|---|---|---|---|
| `m2m_changed` (`membership_notification`) | `Room.members.through` | `post_add`/`post_remove`/`post_clear` | Updates `room.updated_at`; for group rooms, sends `added_to_room`, `users_added_to_room`, `removed_from_room`, `users_removed_from_room` notifications; **skips private rooms** |
| `post_save` (`room_notification`) | `Room` | After save, not `created`, not `private` | Sends `room_updated` to all members |

**Key signal nuances**:
- Membership changes for **private rooms are silently ignored** by signals — private
  room lifecycle is managed directly in `FriendsView`/`FriendDeleteView`.
- `room_notification` fires on any non-create `Room.save()`, including saves triggered
  by ORM update calls. Be careful with bulk operations.

---

## Pagination

| Paginator | Used by | page_size | ordering |
|---|---|---|---|
| `MessagePagination` | `MessagesViewSet` | 20 | `(-timestamp, -id)` |
| `ChangeLogPagination` | `SyncView` | 20 | `(id,)` ascending |

Both are `CursorPagination`. The client must follow `next`/`previous` links,
not manually construct cursor query params.

---

## Environment Variables (`.env` in `backend/`)

| Key | Used for |
|---|---|
| `SECRET_KEY` | Django secret (hard-coded in dev — change in prod) |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_DB` | Config read but not yet used by settings to build Redis URLs (URLs are hard-coded to `127.0.0.1:6379`) |
| `EMAIL_HOST_USER` / `EMAIL_HOST_PASSWORD` / `DEFAULT_FROM_EMAIL` | SMTP / OTP emails |
| `GOOGLE_CLIENT_ID` | Google OAuth verification |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` / `DB_HOST` | PostgreSQL connection |
| `GOOGLE_APPLICATION_CREDENTIALS` | Firebase ADC (implicit, not in decouple config) |

---

## Known Backend Issues (authoritative list)

1. **`SyncView.get_queryset` broken** — wrong signature and missing `return`.
   `/sync/` raises `TypeError` until fixed. Client should stub the call and
   fall back to per-room message fetch.

2. **`ChangeLog` GIN filter unverified** — `user_ids_affected__contains=[id]`
   correctness with the GIN index has not been confirmed at scale. Do not rely
   on perfectly gapless cursor behaviour until backend confirms.

3. **`FriendDeleteView` TOCTOU race** — `.exists()` check and `.remove()` are
   not atomic. Handle 404 on retry as idempotent.

4. **Multi-device presence is coarse** — `user_online_{id}` cache key is
   per-user, not per-device. One device disconnecting won't mark a user offline
   if another device's ping is still refreshing the key.

5. **`ack` has no client correlation id** — the server ack only returns
   `{ type: "ack", message_id: <server_id> }`. No `local_uuid` echo.
   Client must reconcile optimistic messages by FIFO per room or
   sender+room+timestamp proximity. This is a known limitation flagged to
   the backend team.

6. **Hard-coded Redis URLs** — `settings.py` has `redis://127.0.0.1:6379/0`
   and `/1` hard-coded even though `REDIS_HOST/PORT/DB` are in `.env`.
   In production these must be made dynamic.

7. **Firebase credentials not in `.env`** — the Firebase Admin SDK relies on
   the system-level `GOOGLE_APPLICATION_CREDENTIALS` env var. This is not
   managed by python-decouple. The credentials JSON path must be set before
   running Celery workers.

---

## Client Integration Notes (additions to `04_agent_task_checklist.md`)

- **WS auth confirmed**: use `?token=<JWT>` query param on the WS URL — no header/cookie needed.
- **Sync cursor**: DRF `CursorPagination` — follow `next` link, do NOT construct `?after_id=...`.
- **`ChangeLogSerializer` fields**: only serialises `model_type`, `object_id`, `room_id`,
  `change_type`, `payload` — the cursor `id` field is **NOT** included in the API response.
  The client must therefore persist the DRF cursor token, not a raw `id` value.
- Trap WS close code `4001` -> force re-login.
- Register FCM token on app start and on every `onTokenRefresh` event.
- Do not trust push payload body — always re-fetch on foreground/tap.
- Handle `FriendDeleteView` 404 as idempotent success.
- Optimistic message reconciliation: FIFO per room (no correlation id from server yet).
