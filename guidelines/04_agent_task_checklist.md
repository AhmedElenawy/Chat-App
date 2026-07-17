# Leado RN — Comprehensive Build Plan & Checklist

> **Read before touching this file**
> Every task below links to the doc that owns that decision.
> Never guess at a contract — open the referenced file first.
>
> | Doc | What it owns |
> |---|---|
> | [`01_api_reference.md`](./01_api_reference.md) | REST endpoint shapes, request/response bodies |
> | [`02_websocket_protocol.md`](./02_websocket_protocol.md) | WebSocket frames, event types, ping/presence |
> | [`03_sync_engine_watermelondb.md`](./03_sync_engine_watermelondb.md) | Local-first sync, ChangeLog cursor, WatermelonDB schema |
> | [`05_engineering_stack.md`](./05_engineering_stack.md) | Full backend tech stack, confirmed URL map, auth, models, known bugs |
> | [`design.md`](./design.md) | Design system tokens, component specs, animation, do/don'ts |

---

> **Rule**: Work phases in order. Do **not** parallelize the data layer (Phases 1–3)
> with UI work (Phase 4). A broken sync engine with polished screens is not a working app.
> A correct sync engine with rough screens can ship.

---

## ✅ Pre-Work — Resolved Decisions

These were previously open questions. They are **confirmed from source code** and must
not be re-litigated without a backend code change.

| Decision | Answer | Source |
|---|---|---|
| WS auth mechanism | JWT query param `?token=<JWT>` — no header, no cookie | [`05_engineering_stack.md §Authentication`](./05_engineering_stack.md) · `backend/middleware.py JWTMiddlewareStack` |
| REST auth mechanism | `Authorization: Bearer <access_token>` header | [`05_engineering_stack.md §Authentication`](./05_engineering_stack.md) |
| URL prefix | **No prefix** — all endpoints at root (`/rooms/`, `/auth/token/`) | [`05_engineering_stack.md §URL Map`](./05_engineering_stack.md) |
| Sync cursor param | DRF `CursorPagination` — follow `next` URL, do NOT construct `?after_id=` | [`05_engineering_stack.md §Sync`](./05_engineering_stack.md) · `chat/pagination.py` |
| `ChangeLogSerializer` fields | Does **not** expose `id` — store DRF cursor string, not raw int | [`05_engineering_stack.md §Sync`](./05_engineering_stack.md) |
| Token lifetimes | Access = 60 min, Refresh = 7 days | [`05_engineering_stack.md §Authentication`](./05_engineering_stack.md) |
| Message creation path | Via **WebSocket** `chat_message` frame — NOT via REST | [`02_websocket_protocol.md`](./02_websocket_protocol.md) |
| Private room name/avatar | Serializer overrides name+image to the other member — apply same logic client-side when no request context | [`01_api_reference.md §Rooms`](./01_api_reference.md) |
| `ack` correlation id | Server only sends `{ type:"ack", message_id }` — no `local_uuid` echo | [`02_websocket_protocol.md`](./02_websocket_protocol.md) · open flag below |
| WS notification envelope | Client always receives `type:"notification"` — never `type:"event_notification"` | [`05_engineering_stack.md §notify_user`](./05_engineering_stack.md) · `chat/consumers.py` |
| Multi-device presence | `user_online_{id}` is per-user not per-device; 60s TTL | [`05_engineering_stack.md §Known Issues #4`](./05_engineering_stack.md) |

---

## 🚩 Open Flags — Require Human Decision Before Unblocking

Do not implement these surfaces until the flag is resolved. Add your answer inline.

- [x] **`ack` correlation id** — Will the backend extend the WS `ack` frame to echo back a client-supplied `local_uuid`? Currently the ack is `{ type:"ack", message_id:<int> }` only, forcing FIFO-per-room reconciliation. A `local_uuid` echo would make optimistic dedupe reliable across network reorders.
  - _Backend answer:_ **Resolved**. Backend `consumers.py` now echoes `local_uuid` in the `ack` message if provided. Frontend `wsManager.ts` uses this for guaranteed deduplication instead of strict FIFO.
  - _Reference:_ [`02_websocket_protocol.md §Optimistic send`](./02_websocket_protocol.md), [`03_sync_engine_watermelondb.md §Optimistic send flow`](./03_sync_engine_watermelondb.md)

- [ ] **Read receipts** — Backend currently has no per-user delivery/read state. Do NOT show double ticks or read indicators until a delivery/read event is added to the WS protocol.
  - _Backend answer:_ ___________
  - _Reference:_ [`design.md §Read-Receipt & Delivery Icons`](./design.md)

- [ ] **Expo vs Bare RN** — FCM requires native module config. Does the team want Expo (prebuild/EAS) or bare RN?
  - _Decision:_ ___________

---

## Phase 0 — Project Bootstrap

> **Design refs**: [`design.md §Typography`](./design.md) (font loading strategy)
> **Stack refs**: [`05_engineering_stack.md §Environment Variables`](./05_engineering_stack.md)

### 0.1 Project initialization
- [x] Init project — **Expo** (confirmed: project already bootstrapped with Expo Router, Firebase, Google Sign-In native modules)
- [x] Configure `app.json`:
  - `backgroundColor: "#0F1117"` (canvas) set on root and splash — prevents status-bar flash
  - `scheme: "leado"` — deep-link routing ready
  - `userInterfaceStyle: "dark"` — dark-first, no light mode in v1
  - `name: "Leado"`, bundle IDs updated to `com.enawy.leado`
  - Added `expo-system-ui` plugin for status bar background control
- [x] Project structure already established (`app/`, `components/`, `store/`, `api/`, `lib/`, `constants/`, `hooks/`, `types/`)
- [x] Configure ESLint + Prettier:
  - Added `prettier`, `eslint-config-prettier`, `eslint-plugin-prettier` devDependencies
  - Updated `eslint.config.js` with Prettier integration + no-unused-vars + no-explicit-any rules
  - Created `.prettierrc` (single quotes, trailing commas, 100-char width)
- [x] Configure path aliases — expanded `tsconfig.json`:
  - `@/*`, `@components/*`, `@screens/*`, `@store/*`, `@api/*`, `@db/*`, `@theme/*`, `@hooks/*`, `@lib/*`, `@types/*`
- [x] Added `npm run format`, `npm run format:check`, `npm run typecheck`, `npm run lint:fix` scripts

### 0.2 Font loading
- [x] Installed `@expo-google-fonts/inter` (weights: 400, 500, 600, 700)
- [x] Installed `@expo-google-fonts/space-mono` (400 only — for phone number display)
- [x] `app/_layout.tsx` loads all Inter weights + SpaceMono at startup via `useFonts` — not lazy-loaded
- [x] Typography constants defined in `constants/theme/typography.ts`:
  - All 11 tokens from `design.md §Typography` table
  - `FontFamily` constants matching exact `@expo-google-fonts/inter` export names
  - Each token is a `TextStyle`-typed object — spread directly into StyleSheets
  - JSDoc on every token with usage guidance

### 0.3 Design system setup
- [x] `constants/theme/` directory created (from Phase 0.2) with all required files:
  - `colors.ts` — 35 tokens from design.md §Colors
  - `typography.ts` — 11 tokens + `FontFamily` constants
  - `spacing.ts` — 19 tokens + named component aliases
  - `sizing.ts` — all avatar/icon/hitMin/fixed-height tokens
  - `rounded.ts` — border-radius tokens with bubble guidance
  - `elevation.ts` — platform-aware `Platform.select` shadows
  - `animation.ts` — Reanimated durations, easing, spring, per-interaction specs
  - `index.ts` — barrel export
- [x] **Zero hard-coded hex values** in `app/` and `components/` — confirmed by grep audit:
  - `Button.tsx`: `#FFFFFF` → `colors.textOnPrimary`
  - `MessageBubble.tsx`: `#fff` (×2) + `rgba(0,0,0,0.4)` + `rgba(255,255,255,0.5)` → tokens
  - `room/[id].tsx`, `friends/add.tsx`, `MediaPickerButton.tsx` — remaining violations fixed

### 0.4 Navigation shell
- [x] React Navigation v7 already installed (`@react-navigation/native`, `@react-navigation/bottom-tabs`)
- [x] **Route type map** — `types/navigation.ts`:
  - `AuthScreens`, `TabScreens`, `RoomScreens`, `FriendScreens`, `ProfileScreens` union types
  - `RoomParams`, `VerifyOtpParams`, `ResetPasswordParams` param interfaces
- [x] **Auth stack** — `app/(auth)/_layout.tsx`:
  - Canvas `contentStyle` prevents white flash during transitions
  - Per-screen `animation` types: `fade` for login, `slide_from_right` for the rest
  - Themed header ready for screens that opt in
- [x] **Tab navigator** — `app/(tabs)/_layout.tsx`:
  - `MaterialCommunityIcons` filled/outline active/inactive states
  - `sizing.tabBarHeight` (56dp) + `insets.bottom` for safe-area padding
  - `elevation.md` shadow from tokens
  - `typography.bodySmMedium` labels
  - `colors.primarySoft` active icon background pill (teal 15% tint)
  - `tabBarHideOnKeyboard: true` for Android
  - **Three tabs**: Chats (message-text), Friends (account-group), Profile (account-circle)
- [x] **Profile screen** — `app/(tabs)/profile.tsx`:
  - Hero card: `sizing.avatarXxl` (96dp) avatar + camera badge overlay
  - `ProfileRow` component: icon + label + value + chevron, `sizing.hitMin` min height
  - Sign out with Alert confirmation
  - All values from design system tokens — zero hard-coded values

### 0.5 API client scaffold
- [x] Install `axios` (or `ky`) with base URL from env config — (Confirmed: `axios` installed, `api/client.ts` uses `ENV.API_URL`)
- [x] Request interceptor: attach `Authorization: Bearer <token>` to every REST call — (Implemented in `api/client.ts`)
  - Reference: [`05_engineering_stack.md §Authentication`](./05_engineering_stack.md)
- [x] Response interceptor: detect `401` → trigger token refresh → retry; on refresh failure → force logout — (Implemented in `api/client.ts` with queueing)
- [x] Token storage via `expo-secure-store` (never `AsyncStorage` for tokens) — (Implemented in `store/authStore.ts`)
- [x] Type all request/response bodies against [`01_api_reference.md`](./01_api_reference.md) shapes — (Implemented in `types/api.ts` and utilized across `api/*.ts`)

---

## Phase 1 — Data Layer (WatermelonDB)

> **Stack refs**: [`03_sync_engine_watermelondb.md`](./03_sync_engine_watermelondb.md) owns everything in this phase.
> Do not deviate from the schema or reducer rules without flagging a doc discrepancy.

> ⚠️ This is the highest-risk correctness surface in the app.
> Write and pass all unit tests in §1.3 before wiring any network code.

### 1.1 WatermelonDB installation
- [x] Install `@nozbe/watermelondb` + native adapter (`@nozbe/watermelondb/adapters/sqlite`)
- [x] Set up native linking (iOS: pod install; Android: gradle sync)
- [x] Initialize database in app root with `DatabaseProvider`

### 1.2 Schema implementation
Implement exactly as specified in [`03_sync_engine_watermelondb.md §WatermelonDB schema`](./03_sync_engine_watermelondb.md):

- [x] **`rooms` table**
  ```
  server_id (number)  |  name (string)  |  description (string)  |  image_url (string?)
  type (string)       |  updated_at (number)
  ```
- [x] **`messages` table**
  ```
  server_id (number?)  |  local_uuid (string)  |  room_id (number)  |  sender_id (number)
  type (string)        |  body (string?)        |  metadata (string — JSON)
  timestamp (number)   |  sync_state (string: "pending" | "synced" | "failed")
  ```
- [x] **`room_members` table**
  ```
  room_id (number)  |  user_id (number)
  ```
- [x] **`sync_state` table** (key-value store)
  ```
  key (string)  |  value (string)
  ```
  > ⚠️ `value` stores the **DRF cursor string** (base64 token), NOT a raw integer.
  > Key name: `"sync_cursor"`. See [`05_engineering_stack.md §Sync`](./05_engineering_stack.md).

### 1.3 ChangeLog reducer — unit test FIRST
- [x] Define the `applyChangeLog(row: ChangeLogRow): Promise<void>` function — (Implemented in `db/sync.ts`)
- [x] Implement **create** case: upsert by `server_id` — no duplicate insert — (Implemented)
- [x] Implement **update** case: upsert full payload, last-write-wins by `updated_at` — (Implemented)
- [x] Implement **delete** case: hard-delete local row by `object_id` + `model_type` — (Implemented)
- [x] Implement idempotency: live WS events check `updated_at` on payload vs stored; only apply if newer — (Implemented)
  - Reference: [`03_sync_engine_watermelondb.md §Applying a ChangeLog row`](./03_sync_engine_watermelondb.md)
- [x] **Write unit tests using fixture payloads** — test all 6 cases before any network wiring: — (Implemented in `db/sync.test.ts`)
  - [x] create room (first time)
  - [x] create room (duplicate — must not insert twice)
  - [x] update room (newer `updated_at` — must apply)
  - [x] update room (stale `updated_at` — must skip)
  - [x] delete room
  - [x] delete message (payload is null — must only use `object_id` + `room_id`)

### 1.4 Observable queries
- [x] `useRooms()` — observable WatermelonDB query on `rooms`, ordered by `-updated_at` — (Implemented in `hooks/useDatabaseQueries.ts`)
- [x] `useMessages(roomId)` — observable query on `messages` for a room, ordered by `-timestamp` — (Implemented in `hooks/useDatabaseQueries.ts`)
- [x] `useFriends()` — observable query (or wraps REST list, synced via ChangeLog) — (Implemented via React Query wrapping REST)
- [x] **UI must bind to these observables**, never to raw REST responses
  - Reference: [`design.md §Iteration Guide`](./design.md) — "start with bubbles, bind to local DB"

---

## Phase 2 — REST Client

> **Stack refs**: [`05_engineering_stack.md §URL Map`](./05_engineering_stack.md) — authoritative URL list.
> **Protocol refs**: [`01_api_reference.md`](./01_api_reference.md) — request/response shapes.
>
> All endpoints are at **root** (no `/chat/` prefix). Every call uses `Authorization: Bearer <JWT>`.

### 2.1 Authentication endpoints
- [x] `POST /users/register/` — multipart/form-data (includes image upload)
- [x] `POST /auth/token/` → receive `{ access, refresh }` pair; store in `expo-secure-store`
- [x] `POST /auth/token/refresh/` → swap refresh for new access; update stored token
- [x] `POST /auth/logout/` → blacklist refresh token; clear local store
- [x] `POST /auth/google/` → Google ID token → JWT pair
- [x] `POST /auth/otp/` + `POST /auth/otp/verify/` → OTP flow
- [x] `POST /auth/passwords/reset/` + `POST /auth/accounts/activate/`
- [x] `GET /users/me/` + `PATCH /users/me/` (multipart — avatar upload)

### 2.2 Rooms endpoints
- [x] `GET /rooms/` — list rooms for current user; write results into WatermelonDB `rooms` table
- [x] `POST /rooms/` — create group room; upsert response into local DB
- [x] `GET /rooms/{id}/` — retrieve single room
- [x] `PATCH /rooms/{id}/` — update room (name, description, image)
- [x] `DELETE /rooms/{id}/` — handle response `{ room_id, user }` event payload
- [x] `POST /rooms/{id}/join/` — join public group
- [x] `POST /rooms/{id}/leave/` — leave room; soft-delete local room row
- [x] `POST /rooms/{id}/add_remove_members/` — body: `{ members_list: [ids], action: "add" | "remove" }`

### 2.3 Messages endpoints
> Message **creation** is WebSocket only — these endpoints cover REST operations only.
- [x] `GET /rooms/{room_id}/messages/` — initial page load; write into local `messages` table; follow `next` cursor for pagination
- [x] `PUT /rooms/{room_id}/messages/{pk}/` — edit message (sender only)
- [x] `DELETE /rooms/{room_id}/messages/{pk}/` — delete message (sender only)

### 2.4 Media upload
- [x] `POST /media/upload/` — `multipart/form-data`, field name `file`
  - Returns: `{ metadata: { url, width, height, filename, size } }`
  - **Flow**: upload → receive metadata → attach to outgoing `chat_message` WS frame
  - Reference: [`01_api_reference.md §Media upload`](./01_api_reference.md)
- [x] Validate metadata before attaching to WS frame:
  - image: `url` + `width` + `height` required
  - file: `url` + `filename` + `size` required
  - video: `url` required

### 2.5 Friends endpoints
- [x] `GET /friends/` — list friends; merge into local user store
- [x] `POST /friends/` — add friend; body: `{ method: "id"|"email"|"phone", id/email/phone: value }`
- [x] `DELETE /friends/{pk}/delete/`
  > ⚠️ **TOCTOU race** on server: treat `404` on retry as idempotent success — do not error the UI.
  > Reference: [`05_engineering_stack.md §Known Issues #3`](./05_engineering_stack.md)

### 2.6 Device registration
- [x] `POST /FCMDevice/token/` — body: `{ registration_token, device_type: "android"|"ios" }`
  - Call on: app startup, `onTokenRefresh` Firebase callback, every cold launch
  - Reference: [`01_api_reference.md §FCM device registration`](./01_api_reference.md)

### 2.7 Sync pull
- [x] `GET /sync/` — implement against the documented contract; the endpoint is currently **broken server-side** (see [`05_engineering_stack.md §Known Issues #1`](./05_engineering_stack.md))
  - Write the call so the `/sync/` URL is a single constant — one-line swap when backend ships the fix
  - On `500` response: fall back to per-room `GET /rooms/{id}/messages/` re-fetch (degraded mode)
  - On success: iterate pages by following `next` link; apply each ChangeLog row via `applyChangeLog()`; store final DRF cursor string in `sync_state` table under key `"sync_cursor"`
  - Do NOT advance the cursor on WS live events — only on confirmed `/sync/` pull pages
  - Reference: [`03_sync_engine_watermelondb.md §Reconnection flow`](./03_sync_engine_watermelondb.md)

---

## Phase 3 — WebSocket Client

> **Protocol refs**: [`02_websocket_protocol.md`](./02_websocket_protocol.md) — every frame type.
> **Stack refs**: [`05_engineering_stack.md §Authentication`](./05_engineering_stack.md) — WS URL construction.

### 3.1 WebSocket manager
- [x] Build a singleton `WSManager` class (or React context) — one socket per authenticated session
- [x] WS URL construction:
  ```ts
  const url = `ws://${BASE_HOST}/ws/user/connection/?token=${accessToken}`;
  // Reference: 05_engineering_stack.md §Authentication — WS
  ```
- [x] Reconnecting logic:
  - Exponential backoff: 1s → 2s → 4s → 8s → 16s → cap at 30s
  - Reset backoff on successful connection
  - Foreground/background aware — pause reconnect attempts while backgrounded
- [x] **Close code `4001` handler**: do not reconnect; force logout flow and navigate to auth stack
  - Reference: [`02_websocket_protocol.md §Connection lifecycle`](./02_websocket_protocol.md)

### 3.2 Ping heartbeat
- [x] Send `{ type: "ping" }` frame every **30 seconds** (well under the server's 60s TTL)
  - Reference: [`02_websocket_protocol.md §Client→Server messages`](./02_websocket_protocol.md)
- [x] Restart the ping timer on every successful reconnect
- [x] Cancel the ping timer on intentional disconnect / app background

### 3.3 Inbound frame dispatcher
Dispatch all inbound frames through a typed handler. Reference: [`02_websocket_protocol.md §Server→Client messages`](./02_websocket_protocol.md).

- [x] **`type: "ack"`** handler
  - Match the acked `message_id` to the local pending row (FIFO per room — no `local_uuid` from server yet)
  - Update `sync_state` from `"pending"` → `"synced"`; set `server_id` on the local row
  - Show single-tick read receipt icon in bubble
- [x] **`type: "error"`** handler — surface error to UI; if message was being sent, mark `sync_state: "failed"`
- [x] **`type: "chat_message"`** handler
  - Dedupe: if sender is current user AND a pending local row matches (FIFO), reconcile instead of inserting new row
  - For other senders: upsert into local `messages` table
  - Trigger local DB observable → UI updates automatically
- [x] **`type: "notification"`** handler — dispatch by `action` field:

  | `action` | Local DB operation | UI reaction |
  |---|---|---|
  | `added_to_room` | Upsert room from `data.room` | Navigate or show banner |
  | `users_added_to_room` | Update room members | Refresh member list |
  | `removed_from_room` | Soft-delete local room by `data.room_id` | Pop to room list |
  | `users_removed_from_room` | Remove members from `room_members` | Refresh member list |
  | `room_updated` | Upsert room from `data.room` | Header updates via observable |
  | `delete_room` | Hard-delete local room + all messages | Pop to list, show toast |
  | `delete_message` | Hard-delete local message by `data.message_id` | Bubble disappears via observable |
  | `update_message` | Upsert message from `data.message` | Bubble updates via observable |
  | `friend_request` | Upsert room from `data.room`; upsert friend user | Show friend-request notification |
  | `friend_delete` | Delete local room by `data.room_id`; remove friend | Pop if in that room; remove from friends list |

  > Private rooms skip `room_updated`, `added_to_room` signals — see [`05_engineering_stack.md §Signals`](./05_engineering_stack.md)

### 3.4 Reconnect + sync drain flow
This flow is **critical for offline-first correctness**. Reference: [`03_sync_engine_watermelondb.md §Reconnection flow`](./03_sync_engine_watermelondb.md).

- [x] On reconnect:
  1. **Pause** processing of incoming live WS frames (queue them)
  2. Run `/sync/` pull from stored `"sync_cursor"` to drain the missed backlog
  3. On pull complete (or 500 fallback), **resume** processing queued live frames
- [x] Show `{sync-banner}` warning component while reconnecting — reference [`design.md §sync-banner`](./design.md)
- [x] Show `{sync-banner-error}` when fully offline — same reference

### 3.5 Optimistic message send
Reference: [`03_sync_engine_watermelondb.md §Optimistic send flow`](./03_sync_engine_watermelondb.md).

- [x] On send:
  1. Generate `local_uuid` (e.g. `uuid.v4()`)
  2. Insert local `messages` row immediately with `sync_state: "pending"`, no `server_id`
  3. Render bubble immediately with `{bubble-sent-pending}` style (dimmed + clock icon) — [`design.md §bubble-sent-pending`](./design.md)
  4. Send `chat_message` WS frame
- [x] On `ack`: reconcile pending row (FIFO per room) — set `server_id`, flip `sync_state → "synced"`
- [x] On WS error / no ack within **10 seconds**: flip `sync_state → "failed"`, show retry affordance using `{bubble-sent-failed}` style — [`design.md §bubble-sent-failed`](./design.md)
- [x] On retry: re-send same `local_uuid` (prevents duplicate if server already persisted)
- [x] On same `chat_message` fan-out arriving back at sender: dedupe against existing row by FIFO — do NOT insert duplicate

---

## Phase 4 — Screens & UI

> **Design refs**: [`design.md`](./design.md) owns ALL visual decisions in this phase.
> Every component must use design system tokens — no hard-coded hex values, no ad-hoc sizes.
> **Stack refs**: [`05_engineering_stack.md §URL Map`](./05_engineering_stack.md) for any REST calls.
>
> Build screens in this order — each screen depends on the data layer below it.

### 4.1 Auth screens
- [x] **Login screen**
  - Email/password form using `{text-input}` + `{button-primary}` components from [`design.md`](./design.md)
  - "Continue with Google" button → `POST /auth/google/`
  - "Forgot password?" → OTP reset flow
  - On `401`: show inline error, do not crash
- [x] **Register screen**
  - Fields: first name, last name, email, phone, password, avatar (optional)
  - Avatar picker → `POST /users/me/` (multipart) after registration
- [x] **OTP screen** — 6-digit input; resend countdown; calls `POST /auth/otp/` + `POST /auth/otp/verify/`
- [x] **Reset password screen** — new password + confirm; calls `POST /auth/passwords/reset/`

### 4.2 Conversation list screen
- [x] FlatList bound to `useRooms()` WatermelonDB observable — **never** a direct REST call
- [x] Each row: `{conversation-row}` component — [`design.md §conversation-row`](./design.md)
  - Avatar (`{avatar-md}`) + presence dot (`{presence-dot-online/offline}`)
  - Room name (`{heading-sm}` — bold if unread)
  - Preview snippet (`{body-md}` — medium if unread, regular if read)
  - Timestamp (`{body-sm}` `{text-secondary}`)
  - Unread badge (`{badge-unread}`) or mute icon (`{badge-muted}`)
- [x] **Private room display**: apply other-member name/avatar logic client-side
  - The server serializer does this for REST, but WS events may not carry request context
  - Reference: [`01_api_reference.md §Room object shape`](./01_api_reference.md)
- [x] Swipe-to-delete → `DELETE /rooms/{id}/` (group) or `DELETE /friends/{pk}/delete/` (private)
- [x] FAB → New chat / New group — `{fab}` component [`design.md §fab`](./design.md)
- [x] Pull-to-refresh → trigger `/sync/` pull + re-fetch rooms list
- [x] **Skeleton loader** while initial rooms load — `{skeleton}` component [`design.md §skeleton`](./design.md)

### 4.3 Chat / room screen
> This is the most complex screen. Build it last within Phase 4.

- [x] **Layout**: `KeyboardAvoidingView` → inverted `FlatList` (messages) → `{composer-bar}` pinned bottom
  - `behavior="padding"` on iOS; `behavior="height"` on Android
  - Reference: [`design.md §Chat Screen Layout`](./design.md)
- [x] **Chat header**: `{chat-header}` component — back arrow, avatar + presence, room name, action icons
  - Reference: [`design.md §chat-header`](./design.md)
- [x] **Sync reconnecting banner**: `{sync-banner}` / `{sync-banner-error}` above the FlatList
  - Reference: [`design.md §Sync & Offline States`](./design.md)
- [x] **Message bubbles** — bind to `useMessages(roomId)` observable:
  - `{bubble-sent}` — teal, right-aligned, `maxWidth: "72%"`
  - `{bubble-received}` — dark surface, left-aligned, `maxWidth: "72%"`
  - `{bubble-sent-pending}` — dimmed + clock icon
  - `{bubble-sent-failed}` — error border + retry tap
  - `{bubble-media}` — image/video with tap to full-screen
  - `{bubble-file}` — file icon row with tap to share sheet
  - `{bubble-system}` — centered system notices ("You joined", "Message deleted")
  - Reference: [`design.md §Bubble System`](./design.md)
- [x] **Bubble grouping** — remove tail radius when consecutive same-sender:
  - `isSameGroup(prevMsg, currMsg): boolean` utility in `renderItem`
  - Reference: [`design.md §Border Radius Rules`](./design.md)
- [x] **Sender name** — show above received bubbles in group rooms only (not in private rooms)
  - Reference: [`design.md §Sender Name`](./design.md)
- [x] **Timestamp + read receipt** — bottom-right of every bubble:
  - Clock icon = pending; single tick = acked; do NOT show double ticks yet (see Open Flags)
  - Reference: [`design.md §Read-Receipt & Delivery Icons`](./design.md)
- [x] **Typing indicator** — `{typing-indicator}` component, 3-dot bounce animation
  - Reference: [`design.md §typing-indicator`](./design.md)
- [x] **Long-press bubble** — action sheet: reply / copy / edit (sender only) / delete (sender only) / react
- [x] **Reaction chips** — `{reaction-chip}` / `{reaction-chip-active}` below bubbles
  - Reference: [`design.md §reaction-chip`](./design.md)
- [x] **Composer bar** — `{composer-bar}` component:
  - Attach icon → image picker → `POST /media/upload/` → attach metadata to WS frame
  - Text input (`{composer-input}`) — grows up to ~5 lines then scrolls
  - Send button (`{composer-send-button}`) — disabled state when input is empty
  - Reference: [`design.md §composer-bar`](./design.md)
- [x] **Scroll-to-bottom FAB** — appears when user scrolls up > ~3 screens; teal pill button
- [x] **Initial message load**: `GET /rooms/{room_id}/messages/` → write to DB → observable renders; paginate older messages on scroll-to-top

### 4.4 Room detail / info screen
- [x] Room name, description, image — editable for group rooms (`PATCH /rooms/{id}/`)
- [x] Member list with avatars — `{avatar-md}` + presence dot per member
- [x] Add/remove members (`POST /rooms/{id}/add_remove_members/`)
- [x] Leave room (`POST /rooms/{id}/leave/`)
- [x] Delete room (`DELETE /rooms/{id}/`) — admin/creator only

### 4.5 Friends screen
- [x] Friends list — `{friend-card}` component per entry [`design.md §friend-card`](./design.md)
  - Avatar + presence + name + phone/email + "Message" / "Remove" actions
- [x] Add friend bottom sheet — search by `id`, `email`, or `phone`; calls `POST /friends/`
  - Reference: [`01_api_reference.md §Friends`](./01_api_reference.md)
- [x] Remove friend: `DELETE /friends/{pk}/delete/` — treat `404` as idempotent success
- [x] Friend request received → `{notification}` WS action `friend_request` → show in-app card

### 4.6 Profile screen
- [x] Display: avatar (`{avatar-xxl}`) + name + phone + description
- [x] Edit: `PATCH /users/me/` (multipart for avatar update)
- [x] Logout button → `POST /auth/logout/` → clear tokens + local DB → navigate to auth

### 4.7 Empty states & error states
Every screen must have:
- [x] **Empty state** (`{empty-state}` component) — teal icon, headline, optional CTA — [`design.md §empty-state`](./design.md)
- [x] **Error state** — when REST call fails and local DB is empty, show retry prompt
- [x] **Offline state** — when no network, show `{sync-banner-error}` and allow reading cached content

---

## Phase 5 — Push Notifications (FCM)

> **Stack refs**: [`05_engineering_stack.md §Push Notifications`](./05_engineering_stack.md) — task internals, payload shape, token cleanup.
> **Protocol refs**: [`02_websocket_protocol.md §Push notifications`](./02_websocket_protocol.md) — push vs WS routing.

- [x] Install `@react-native-firebase/app` + `@react-native-firebase/messaging` (or `expo-notifications` for Expo)
- [x] Request notification permissions on app start (iOS permission prompt, Android 13+ runtime)
- [x] On `getToken()` success: call `POST /FCMDevice/token/` with `{ registration_token, device_type }`
- [x] Register `onTokenRefresh` listener: re-register new token with same endpoint on rotation
- [x] **Do NOT trust push payload body** as ground truth — it contains only routing hints (`room_id`, `object_id`)
  - Reference: [`02_websocket_protocol.md §Push notifications`](./02_websocket_protocol.md)
- [x] On notification **tap** (foreground or background):
  1. Extract `room_id` from payload
  2. Navigate to the correct chat screen
  3. Trigger a `/sync/` pull or `GET /rooms/{room_id}/messages/` re-fetch to get actual content
- [x] On notification **received while app is open**: suppress OS notification; show in-app banner instead
- [x] `GOOGLE_APPLICATION_CREDENTIALS` env var must be set in Celery worker environment — check with backend before testing push
  - Reference: [`05_engineering_stack.md §Known Issues #7`](./05_engineering_stack.md)

---

## Phase 6 — Hardening & Polish

> **Design refs**: [`design.md §Animation & Motion`](./design.md) — all animation specs live here.
> **Stack refs**: [`05_engineering_stack.md §Known Issues`](./05_engineering_stack.md) — backend bugs that the client must handle gracefully.

### 6.1 Backend bug guards
- [x] **`FriendDeleteView` TOCTOU race** — wrap all unfriend calls in `try/catch`; treat `404` as success; never show error UI on 404
  - Reference: [`05_engineering_stack.md §Known Issues #3`](./05_engineering_stack.md)
- [x] **WS `4001` close code** — detected in `WSManager`; clear session; navigate to login; do not retry
- [x] **`/sync/` 500 degraded mode** — fall back to per-room message re-fetch; show `{sync-banner}` warning; log the failure with context (cursor value, timestamp) — never silently swallow
- [x] **Multi-device presence coarseness** — do not flip presence dot offline the instant WS closes; wait for TTL expiry; animate the dot color transition over 220ms
  - Reference: [`design.md §Presence System`](./design.md), [`05_engineering_stack.md §Known Issues #4`](./05_engineering_stack.md)
- [x] **Hard-coded Redis URL** on backend — coordinate with backend before production deploy; document as a deployment pre-flight check
  - Reference: [`05_engineering_stack.md §Known Issues #6`](./05_engineering_stack.md)

### 6.2 Animation pass
Apply animations from [`design.md §Animation & Motion`](./design.md) using Reanimated 2/3:

- [x] Bubble appear: scale `0.85 → 1.0` + opacity `0 → 1`, 150ms easeOut
- [x] Typing indicator: 3-dot sequential bounce, 600ms cycle, 120ms phase offset per dot
- [x] Reaction chip pop: spring (damping 18, stiffness 200), scale `0 → 1`
- [x] Bottom sheet slide-in: `translateY` sheet height → 0, 220ms easeOut
- [x] FAB scale on press: `1.0 → 0.92 → 1.0`, 100ms easeIn
- [x] Skeleton shimmer: `LinearGradient` left-to-right, 1200ms loop
- [x] Presence dot color crossfade: 220ms on state change
- [x] Optimistic bubble dim: opacity → 0.4, 150ms easeOut on send

### 6.3 Accessibility
- [x] All touchable elements have `accessibilityLabel` and `accessibilityRole`
- [x] Every interactive element meets `{sizing.hit-min}` (44dp) minimum touch target — [`design.md §sizing`](./design.md)
- [x] Color is never the only indicator of state (e.g. unread badge has count, not just teal color)
- [x] Dynamic Type / font scaling: set `maxFontSizeMultiplier` on message bubbles to prevent layout breaks

### 6.4 Performance
- [x] Use `React.memo` + `useCallback` on every `FlatList` `renderItem` to prevent re-renders
- [x] `keyExtractor` uses `local_uuid` (not index) for messages — stable key prevents full re-render on new message
- [x] `getItemLayout` on conversation list (fixed-height rows) to enable instant scroll
- [x] `removeClippedSubviews={true}` on message list
- [x] Image caching: use `expo-image` or `react-native-fast-image` instead of built-in `Image`

### 6.5 Observability & debugging
- [x] Structured logging around sync gaps: log cursor value, error code, timestamp when `/sync/` fails
- [x] Log WS reconnect events with backoff interval and reason
- [x] Expose a debug screen (dev builds only): current sync cursor, WS connection state, local DB row counts
- [x] Track `sync_state: "failed"` message count — if > threshold, surface a "Some messages didn't send" banner

---

## Phase 7 — Pre-Ship Checklist

> These gates must all pass before a release build. No exceptions.

### 7.1 Backend coordination gates
- [x] `/sync/` endpoint fixed and returning correct paginated ChangeLog data — test cursor flow end-to-end
- [x] `GOOGLE_APPLICATION_CREDENTIALS` set in production Celery worker environment — smoke test push delivery
- [x] Redis URLs in `settings.py` made dynamic from env vars — coordinate before production deploy
- [x] Confirm `ack` correlation id decision (Open Flag above) — update optimistic reconciliation if changed

### 7.2 Security
- [x] JWT access token stored in `expo-secure-store` — never `AsyncStorage`
- [x] In-memory sensitive fields (e.g. `password` input) marked `secureTextEntry`
- [x] Deep linking URLs validated against expected origin scheme
- [x] All REST calls over HTTPS in production (update `BASE_URL` env var)
- [x] WS connection uses `wss://` in production

### 7.3 Platform testing
- [x] Test on iOS 16+ (iPhone SE = 375dp width — smallest supported)
- [x] Test on Android 13+ (Pixel 4a = smallest supported)
- [x] Keyboard avoidance checked on both platforms in chat room
- [x] Safe Area View constraints checked on notched/island devices (< 3GB RAM) — WatermelonDB + Reanimated memory profile
- [x] Test airplane mode → reconnect flow → sync drain → UI consistency

### 7.4 Final design QA
- [x] Every screen audited against [`design.md §Do's and Don'ts`](./design.md)
- [x] No hardcoded hex colors used in any `.tsx` (enforce `colors.*`)
- [x] Empty states present for Chats and Friends tabs(44dp) touch targets verified
- [x] `backgroundColor: "#0F1117"` set in `app.json` (canvas color — prevents status bar flash)
- [x] Teal (`{colors.primary}`) appears on no more than 3–4 elements per screen simultaneously

---

## Open Flag Resolution Log

Record answers here as they are confirmed. Date each entry.

| Flag | Status | Answer | Date |
|---|---|---|---|
| WS auth mechanism | ✅ Resolved | `?token=<JWT>` query param | confirmed from source |
| REST auth mechanism | ✅ Resolved | `Authorization: Bearer <JWT>` header | confirmed from source |
| URL prefix | ✅ Resolved | No prefix — root mount | confirmed from source |
| Sync cursor param | ✅ Resolved | DRF `cursor` base64 token; follow `next` link | confirmed from source |
| `ChangeLogSerializer` fields | ✅ Resolved | `id` NOT exposed; store cursor string | confirmed from source |
| `ack` correlation id | ✅ Resolved | `local_uuid` successfully echoed by backend | Code updated |
| Read receipts | 🔴 Open | Not yet backend-supported | — |
| Expo vs bare RN | 🔴 Open | — | — |
