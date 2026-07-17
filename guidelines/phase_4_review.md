# Phase 4 Review — Screens & UI

**Reviewed against:** `guidelines/04_agent_task_checklist.md` §4.1–4.7  
**Scope:** `frontend/app/`, `frontend/components/`  
**Date:** 2026-07-10  
**Verdict:** Phase 4 is marked complete in the checklist, but several **functional bugs** and **spec gaps** remain. Treat as **not ship-ready** until critical items are fixed.

---

## Summary

| Severity | Count |
|----------|-------|
| Critical | 5 |
| High | 8 |
| Medium | 10 |
| Low | 6 |

The data-binding approach (WatermelonDB observables) is mostly correct, but wiring is incomplete: sync banner, pull-to-refresh, failed-message retry, private-room display in chat header, and DB relation keys all have real bugs.

---

## Critical Bugs

### C1 — Sync banner is hardcoded off in chat screen

**Checklist:** §4.3 — wire `{sync-banner}` / `{sync-banner-error}` to WS connection state  
**File:** `frontend/app/room/[id].tsx`

The chat screen imports the **dumb** `components/ui/SyncBanner` and passes `status="synced"`, so the banner never shows. A **connected** implementation already exists at `components/SyncBanner.tsx` (uses `useConnectionStore`).

```tsx
<SyncBanner status="synced" /> {/* TODO: wire to WSManager state */}
```

**Fix:** Use `components/SyncBanner` (no props), or map `useConnectionStore` into `ui/SyncBanner`.

---

### C2 — Pull-to-refresh on chats list is a no-op

**Checklist:** §4.2 — pull-to-refresh triggers `/sync/` pull + re-fetch rooms  
**File:** `frontend/app/(tabs)/index.tsx`

`onRefresh` only sleeps 1 second; it does not call `syncApi.pull()` or `roomsApi.list()`.

```tsx
const onRefresh = async () => {
  setRefreshing(true);
  try {
    // In a real implementation, call wsManager.syncRest() or similar here
    // For now, simulate a network request delay
    await new Promise((r) => setTimeout(r, 1000));
  } finally {
    setRefreshing(false);
  }
};
```

---

### C3 — Swipe-delete always calls `DELETE /rooms/{id}/` (wrong for private chats)

**Checklist:** §4.2 — group → `DELETE /rooms/{id}/`; private → `DELETE /friends/{pk}/delete/`  
**Files:** `frontend/app/(tabs)/index.tsx`, `frontend/hooks/useRooms.ts`

`handleDelete` always uses `useDeleteRoom()` → `roomsApi.delete()`. For private rooms this is the wrong endpoint and can fail or leave inconsistent local state.

---

### C4 — WatermelonDB relations use server IDs against internal record IDs

**Checklist:** §4.2 private room display; §4.3 sender names/avatars  
**Files:** `frontend/db/models/Message.ts`, `RoomMember.ts`, `frontend/components/RoomCard.tsx`, `frontend/components/MessageBubble.tsx`

Foreign keys store **server IDs** (`sender_id`, `user_id`, `room_id`), but `@relation` defaults to joining on WatermelonDB's internal `id`:

```tsx
@relation('rooms', 'room_id') room!: any;
@relation('users', 'sender_id') sender!: any;
```

`RoomCard` loads members via `Q.on('room_members', 'room_id', room.serverId)` while `room_members.user_id` holds server user IDs — the implicit join to `users.id` will not match.

**Symptoms:**
- Private room names/avatars wrong or "Unknown" in conversation list
- Group chat sender names/avatars always "User"
- `message.sender.observe()` in `MessageBubble` returns nothing useful

**Fix:** Add associations with `{ key: 'server_id' }` on relations, or query `Q.where('server_id', senderId)` manually in UI.

---

### C5 — Failed message retry is not wired in the chat UI

**Checklist:** §4.3 — `{bubble-sent-failed}` + retry tap; Phase 3.5 retry via same `local_uuid`  
**Files:** `frontend/app/room/[id].tsx`, `frontend/components/MessageBubble.tsx`, `frontend/api/chat.ts`

`chatApi.retryMessage()` exists, and `MessageBubble` accepts `onRetry`, but the chat screen never passes it. Retry UI exists only on **media** overlays, not text bubbles or the failed bubble body.

---

## High Severity

### H1 — Chat header ignores private-room display logic

**Checklist:** §4.2 / §4.3 — other-member name + avatar for private rooms  
**File:** `frontend/app/room/[id].tsx`

Header uses `room?.name` and `room?.imageUrl` directly. `RoomCard` resolves the other member client-side; the chat header does not.

---

### H2 — Long-press menu incomplete; blocked for received messages

**Checklist:** §4.3 — reply / copy / edit (sender) / delete (sender) / react  
**File:** `frontend/app/room/[id].tsx`

```tsx
const handleLongPress = (msg: MessageModel) => {
  if (msg.senderId !== user?.id) return;
```

Only **Delete** is offered, and only for **own** messages. Received messages cannot copy/reply/react.

---

### H3 — Typing indicator built but not rendered

**Checklist:** §4.3  
**File:** `frontend/app/room/[id].tsx`

`TypingIndicator` is imported but commented out; no WS typing subscription.

---

### H4 — Reaction chips not integrated

**Checklist:** §4.3  
**File:** `frontend/components/ui/ReactionChip.tsx` exists; **never used** in `MessageBubble` or chat screen.

---

### H5 — Logout does not clear local WatermelonDB

**Checklist:** §4.6 — logout → clear tokens + **local DB**  
**File:** `frontend/hooks/useAuth.ts`

`useLogout` clears tokens, WS, React Query, and auth store, but never calls `database.unsafeResetDatabase()` or equivalent. Next user can see prior user's cached rooms/messages.

---

### H6 — "Message" friend navigation is fragile

**Checklist:** §4.5 — Friend card with Message action  
**File:** `frontend/app/(tabs)/friends.tsx`

Finds private room by matching `room.name` to `friend.first_name` only — breaks with full names, duplicate first names, or WS-synced rooms without REST serializer context.

---

### H7 — Friend request has no in-app notification card

**Checklist:** §4.5 — WS `friend_request` → in-app card  
**File:** `frontend/lib/wsManager.ts` updates React Query cache only; no banner/card on Friends screen or elsewhere.

---

### H8 — Message delete can call API with null `serverId`

**File:** `frontend/app/room/[id].tsx`

Pending/failed messages have no `server_id`. Delete flow calls `messagesApi.delete(roomId, msg.serverId!)` after local `markAsDeleted()`, which can hit the API with `undefined` and leave UI/DB inconsistent.

---

## Medium Severity

### M1 — Register screen missing required fields

**Checklist:** §4.1 — first/last name, email, **phone**, password, **avatar (optional)**  
**File:** `frontend/app/(auth)/register.tsx`

Only first name, last name, email, password. No phone, no avatar picker. Checklist also says avatar → `PATCH /users/me/` after registration; that flow is absent (register API supports `image` multipart but UI doesn't use it).

---

### M2 — OTP screen not spec-compliant

**Checklist:** §4.1 — **6-digit input**, **resend countdown**  
**File:** `frontend/app/(auth)/verify-otp.tsx`

Single `TextInput` with `maxLength={10}`; no 6-box UI; resend has no cooldown timer.

---

### M3 — Room info screen missing editable fields and remove-member

**Checklist:** §4.4  
**File:** `frontend/app/room/info.tsx`

Read-only name/description/image. No `PATCH /rooms/{id}/`. Add members works; **remove members** does not (`manageMembers` with `action: 'remove'` unused). **Delete group** shown to all members — no admin/creator guard.

---

### M4 — `FriendCard` missing spec fields/actions

**Checklist:** §4.5 — presence, phone/email, **Message** + **Remove**  
**File:** `frontend/components/FriendCard.tsx`

Shows name + optional description only. No presence dot, phone/email, or explicit "Message" button (remove exists via callback).

---

### M5 — Android `KeyboardAvoidingView` wrong behavior

**Checklist:** §4.3 — iOS `padding`, Android **`height`**  
**File:** `frontend/app/room/[id].tsx`

Uses `behavior={Platform.OS === 'ios' ? 'padding' : undefined}` — composer can be obscured on Android.

---

### M6 — Chats header navigates to invalid route

**File:** `frontend/app/(tabs)/index.tsx`

```tsx
<Pressable onPress={() => router.push('/profile' as any)}>
```

No `app/profile.tsx`; profile lives at `/(tabs)/profile`. Likely unmatched route.

---

### M7 — Skeleton loader is time-based, not data-driven

**Checklist:** §4.2 — skeleton while **initial rooms load**  
**File:** `frontend/app/(tabs)/index.tsx`

Fixed 1.5s timer unrelated to DB/network. Can show skeleton after data exists, or empty state while still "loading".

---

### M8 — Conversation list empty/error states don't use `{empty-state}`

**Checklist:** §4.7  
**File:** `frontend/app/(tabs)/index.tsx`

Custom inline empty UI instead of `EmptyState`. No error/retry when REST fails and DB is empty.

---

### M9 — Chat room header missing action icons

**Checklist:** §4.3 — `{chat-header}` with action icons  
**File:** `frontend/app/room/[id].tsx`

Back + avatar + name only; no call/info/menu icons (info partially via header tap).

---

### M10 — Private room display missing in room info screen

**File:** `frontend/app/room/info.tsx`

Group-only sections are gated, but private rooms still show raw `room.name` / `room.imageUrl` without other-member resolution.

---

## Low Severity

### L1 — Hard-coded colors (checklist §4.0 / Phase 0.3 violation)

Examples outside theme tokens:

| File | Issue |
|------|--------|
| `MessageBubble.tsx` | `#FFF`, `rgba(0,0,0,0.3)` |
| `(tabs)/index.tsx` | `#FFF` on delete text |
| `Button.tsx`, `Input.tsx`, auth screens | `#00A389`, `#232636`, `#3B4261`, `rgba(239,68,68,0.1)` |
| `Skeleton.tsx` | `rgba(255,255,255,0.06)` |

Use `colors.textOnPrimary`, `colors.errorBg`, `colors.borderInput`, etc.

---

### L2 — Duplicate `SyncBanner` components

`components/SyncBanner.tsx` (wired) vs `components/ui/SyncBanner.tsx` (props-only). Chat uses the wrong one; increases confusion.

---

### L3 — Scroll-to-bottom threshold too small

**Checklist:** §4.3 — appears after ~**3 screens**  
**File:** `frontend/app/room/[id].tsx`

Uses `y > 200` instead of viewport-based threshold.

---

### L4 — `FlatList` `keyExtractor` uses WatermelonDB internal `id`

**File:** `frontend/app/room/[id].tsx`

Phase 6 recommends `local_uuid`; less critical now but can cause list flicker on reconcile.

---

### L5 — Add-friend error box uses `primarySoft` instead of error styling

**File:** `frontend/app/friends/add.tsx` — wrong background for errors.

---

### L6 — Presence always offline in conversation rows

**File:** `frontend/components/RoomCard.tsx` — hardcoded `colors.offline`; acceptable as stub but not spec-complete.

---

## What Is Implemented Well

- Auth flow skeleton: login, register, OTP, forgot/reset password, Google sign-in, inline 401 errors on login
- Conversation list bound to WatermelonDB via `withObservables` (not raw REST)
- Chat layout: inverted list, `ComposerBar`, media upload path, pagination hook for older messages
- `MessageBubble`: grouping radii, pending/synced icons, system/media/file bubbles, no double-tick (correct per open flag)
- `EmptyState` used on Friends screen error/empty paths
- Profile + edit-profile with `PATCH /users/me/` multipart avatar
- Friend remove treats 404 as success in `api/friends.ts`

---

## Recommended Fix Order

1. **C4** — Fix server_id relations (unblocks private rooms + sender display everywhere)
2. **C1, C2** — Wire sync banner + pull-to-refresh
3. **C3** — Private vs group delete routing
4. **C5, H8** — Failed send retry + safe delete for pending messages
5. **H1, H2, H3, H4** — Chat header, long-press menu, typing, reactions
6. **H5** — Clear DB on logout
7. **M1–M3** — Register, OTP, room info completeness
8. **L1** — Design token cleanup

---

## Checklist Accuracy Note

Several §4.x items are marked `[x]` in `04_agent_task_checklist.md` but are **not fully implemented** (pull-to-refresh, sync banner wiring, swipe-delete routing, OTP UX, room editing, reaction chips, typing indicator, friend-request card, logout DB clear). Consider unchecking those until fixed.
