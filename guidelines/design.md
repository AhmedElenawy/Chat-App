---
version: 1.0
name: Leado-RN-Design-System
description: >
  Leado is a React Native chat & social app built on Django Channels.
  The design system is dark-first, with a deep navy/slate canvas, a single
  vibrant teal-to-cyan primary gradient, and a clear two-surface hierarchy
  (base canvas vs elevated sheet). Typography uses Inter (variable) scaled
  to mobile reading distances. The component set is purpose-built for chat:
  message bubbles (sent/received/media), conversation-list rows, avatar
  stacks, reaction chips, typing indicators, presence dots, and a persistent
  composer bar. All spacing and sizing tokens are expressed in React Native
  density-independent pixels (dp / logical pixels) — not CSS px.

colors:
  # --- Primary brand ---
  primary: "#00C9A7"          # teal-mint; sent-bubble fill, FAB, active tints
  primary-deep: "#00A389"     # pressed / darker teal
  primary-soft: "#00C9A726"   # teal at 15% opacity; unread badge bg tint
  primary-gradient-start: "#00C9A7"
  primary-gradient-end: "#0EA5E9"  # sky blue; used for gradient CTAs and hero accents

  # --- Accent ---
  accent: "#818CF8"           # indigo; friend-request badge, group icons
  accent-soft: "#818CF826"    # indigo 15% — mention highlight bg

  # --- Semantic ---
  success: "#22C55E"
  success-bg: "#22C55E1A"
  warning: "#F59E0B"
  warning-bg: "#F59E0B1A"
  error: "#EF4444"
  error-bg: "#EF44441A"
  online: "#22C55E"           # presence dot — user is online
  offline: "#6B7280"          # presence dot — user offline
  typing: "#00C9A7"           # typing indicator dot color

  # --- Canvas (dark-first) ---
  canvas: "#0F1117"           # page / screen background
  surface: "#1A1D27"          # card, bottom sheet, message list bg
  surface-raised: "#232636"   # elevated modals, popovers, action sheets
  surface-overlay: "#0F111799" # 60% dark scrim behind modals

  # --- Bubbles ---
  bubble-sent: "#00C9A7"      # outgoing message fill
  bubble-sent-text: "#FFFFFF"
  bubble-received: "#232636"  # incoming message fill
  bubble-received-text: "#E2E8F0"
  bubble-pending: "#00C9A766" # outgoing message at 40% opacity while pending

  # --- Text ---
  text-primary: "#F1F5F9"     # main readable text on dark canvas
  text-secondary: "#94A3B8"   # timestamps, metadata, subtext
  text-tertiary: "#64748B"    # placeholder, disabled labels
  text-on-primary: "#FFFFFF"  # text placed on teal fill
  text-link: "#38BDF8"        # inline hyperlinks, @mentions

  # --- Borders & Dividers ---
  border: "#2D3244"           # hairline dividers between rows
  border-subtle: "#1E2236"    # even quieter dividers inside cards
  border-input: "#3B4261"     # text input resting border
  border-input-focus: "#00C9A7" # input focused — teal

  # --- Interactive states ---
  ripple: "#FFFFFF14"         # 8% white — RN TouchableRipple overlay
  selected-bg: "#00C9A714"    # teal 8% — selected row / active tab bg

typography:
  # React Native fontFamily strings; Inter must be linked via expo-font or
  # react-native-google-fonts. Weights are numeric fontWeight values.

  display:
    fontFamily: "Inter_700Bold"
    fontSize: 28
    lineHeight: 34
    letterSpacing: -0.5
    # Use: screen titles, empty-state headlines

  heading-lg:
    fontFamily: "Inter_600SemiBold"
    fontSize: 22
    lineHeight: 28
    letterSpacing: -0.3
    # Use: section headers, modal titles

  heading-md:
    fontFamily: "Inter_600SemiBold"
    fontSize: 18
    lineHeight: 24
    letterSpacing: -0.2
    # Use: conversation name in chat header, settings group titles

  heading-sm:
    fontFamily: "Inter_600SemiBold"
    fontSize: 16
    lineHeight: 22
    letterSpacing: -0.1
    # Use: message-list row primary name, card titles

  body-lg:
    fontFamily: "Inter_400Regular"
    fontSize: 16
    lineHeight: 24
    letterSpacing: 0
    # Use: message body text in bubbles

  body-md:
    fontFamily: "Inter_400Regular"
    fontSize: 14
    lineHeight: 20
    letterSpacing: 0
    # Use: conversation-list preview snippet, form inputs

  body-md-medium:
    fontFamily: "Inter_500Medium"
    fontSize: 14
    lineHeight: 20
    letterSpacing: 0
    # Use: sender name above received bubble, unread room name

  body-sm:
    fontFamily: "Inter_400Regular"
    fontSize: 12
    lineHeight: 16
    letterSpacing: 0.1
    # Use: timestamp, metadata, badge labels, reaction counts

  body-sm-medium:
    fontFamily: "Inter_500Medium"
    fontSize: 12
    lineHeight: 16
    letterSpacing: 0.1
    # Use: tab labels, pill chip text, read-receipt labels

  caption:
    fontFamily: "Inter_400Regular"
    fontSize: 11
    lineHeight: 14
    letterSpacing: 0.2
    # Use: legal fine print, sync-state labels

  mono:
    fontFamily: "SpaceMono_400Regular"
    fontSize: 13
    lineHeight: 20
    letterSpacing: 0
    # Use: phone number display, device token debug view

rounded:
  # React Native borderRadius values (dp)
  none: 0
  xs: 4
  sm: 8
  md: 12
  lg: 16
  xl: 20
  xxl: 24
  bubble-sent: 18       # sent bubble: lg top-left, md top-right, sm bottom-right, lg bottom-left
  bubble-received: 18   # received bubble: md top-left, lg top-right, lg bottom-right, sm bottom-left
  avatar-sm: 9999       # always full circle
  avatar-lg: 9999
  input: 24             # composer input pill
  chip: 9999            # reaction chips, filter pills
  sheet: 20             # bottom-sheet top corners
  modal: 20
  card: 16

spacing:
  # All values in dp (React Native logical pixels, base 4px grid)
  xxs: 2
  xs: 4
  sm: 8
  md: 12
  base: 16
  lg: 20
  xl: 24
  xxl: 32
  xxxl: 40
  section: 48
  # Component-specific aliases
  bubble-h: 10          # vertical padding inside message bubble
  bubble-v: 12          # horizontal padding inside message bubble
  composer-h: 12        # composer bar vertical padding
  list-row-h: 12        # conversation-list row vertical padding
  list-row-v: 16        # conversation-list row horizontal padding
  avatar-gap: 12        # gap between avatar and content in list row
  safe-bottom: 34       # safe area bottom for devices with home indicator

sizing:
  # Fixed dimensions (dp)
  avatar-xs: 28
  avatar-sm: 36
  avatar-md: 44
  avatar-lg: 56
  avatar-xl: 72
  avatar-xxl: 96
  icon-sm: 16
  icon-md: 20
  icon-lg: 24
  icon-xl: 32
  hit-min: 44           # WCAG AA minimum touch target
  composer-height: 52   # composer bar height (not counting safe area)
  tab-bar-height: 56    # bottom tab bar height
  header-height: 56     # navigation header height
  presence-dot: 10      # online/offline indicator circle
  reaction-chip-h: 28   # height of reaction chip
  typing-dot: 8         # typing indicator dot size
  media-thumb: 200      # max width of image/video in bubble
  media-thumb-h: 160    # max height of image/video thumbnail in bubble
  file-icon: 40         # file-type icon size in file-message bubble

elevation:
  # React Native shadow presets. Platform-aware: use elevation (Android)
  # + shadow* props (iOS) in tandem.
  none:
    elevation: 0
    shadowColor: "transparent"
  sm:
    elevation: 2
    shadowColor: "#000000"
    shadowOffset: { width: 0, height: 1 }
    shadowOpacity: 0.18
    shadowRadius: 2
  md:
    elevation: 4
    shadowColor: "#000000"
    shadowOffset: { width: 0, height: 2 }
    shadowOpacity: 0.22
    shadowRadius: 6
  lg:
    elevation: 8
    shadowColor: "#000000"
    shadowOffset: { width: 0, height: 4 }
    shadowOpacity: 0.28
    shadowRadius: 12
  fab:
    elevation: 6
    shadowColor: "#00C9A7"
    shadowOffset: { width: 0, height: 3 }
    shadowOpacity: 0.4
    shadowRadius: 8

animation:
  # Durations in ms. Use React Native Animated or Reanimated.
  micro: 100            # icon state swap, read-receipt tick
  fast: 150             # bubble appear, chip press
  standard: 220         # screen transition, modal slide-in
  slow: 350             # typing indicator, skeleton fade
  spring:
    damping: 18
    stiffness: 200      # use for FAB scale, reaction chip pop

components:
  # ── Bubbles ──────────────────────────────────────────────────────────────
  bubble-sent:
    backgroundColor: "{colors.bubble-sent}"
    textColor: "{colors.bubble-sent-text}"
    typography: "{typography.body-lg}"
    borderRadius: "18 18 4 18"   # topLeft topRight bottomRight bottomLeft
    paddingVertical: "{spacing.bubble-h}"
    paddingHorizontal: "{spacing.bubble-v}"
    maxWidth: "72%"              # percentage of screen width
    alignSelf: "flex-end"
  bubble-sent-pending:
    backgroundColor: "{colors.bubble-pending}"
    # same shape as bubble-sent; add a small clock icon bottom-right
  bubble-sent-failed:
    backgroundColor: "{colors.error-bg}"
    borderWidth: 1
    borderColor: "{colors.error}"
  bubble-received:
    backgroundColor: "{colors.bubble-received}"
    textColor: "{colors.bubble-received-text}"
    typography: "{typography.body-lg}"
    borderRadius: "18 18 18 4"
    paddingVertical: "{spacing.bubble-h}"
    paddingHorizontal: "{spacing.bubble-v}"
    maxWidth: "72%"
    alignSelf: "flex-start"
  bubble-media:
    borderRadius: "{rounded.md}"
    overflow: "hidden"
    maxWidth: "{sizing.media-thumb}"
    maxHeight: "{sizing.media-thumb-h}"
    # contains an Image component; no padding
  bubble-file:
    backgroundColor: "{colors.surface-raised}"
    borderRadius: "{rounded.md}"
    padding: "{spacing.md}"
    flexDirection: "row"
    alignItems: "center"
    gap: "{spacing.sm}"
    # left: file-type icon {sizing.file-icon}
    # right: filename {typography.body-md-medium} + size {typography.body-sm}
  bubble-system:
    backgroundColor: "transparent"
    textColor: "{colors.text-tertiary}"
    typography: "{typography.body-sm}"
    alignSelf: "center"
    paddingVertical: "{spacing.xs}"
    # Used for "You joined the room", "Message deleted" system notices

  # ── Conversation List ─────────────────────────────────────────────────────
  conversation-row:
    backgroundColor: "{colors.canvas}"
    paddingVertical: "{spacing.list-row-h}"
    paddingHorizontal: "{spacing.list-row-v}"
    flexDirection: "row"
    alignItems: "center"
    gap: "{spacing.avatar-gap}"
    minHeight: "{sizing.hit-min}"
    # Layout: [Avatar] [Content column] [Meta column]
    # Content: room name {heading-sm} + preview snippet {body-md} {text-secondary}
    # Meta: timestamp {body-sm} {text-tertiary} + unread-badge or mute icon
  conversation-row-unread:
    backgroundColor: "{colors.surface}"
    # room name switches to {heading-sm} {text-primary}
    # preview snippet switches to {body-md-medium} {text-primary}
  conversation-row-pressed:
    backgroundColor: "{colors.ripple}"
  conversation-row-selected:
    backgroundColor: "{colors.selected-bg}"

  # ── Avatars ───────────────────────────────────────────────────────────────
  avatar-sm:
    width: "{sizing.avatar-sm}"
    height: "{sizing.avatar-sm}"
    borderRadius: "{rounded.avatar-sm}"
    backgroundColor: "{colors.surface-raised}"
    # fallback: initials in {typography.body-sm-medium} {colors.primary}
  avatar-md:
    width: "{sizing.avatar-md}"
    height: "{sizing.avatar-md}"
    borderRadius: "{rounded.avatar-sm}"
    backgroundColor: "{colors.surface-raised}"
    # standard size for conversation rows and message bubbles
  avatar-lg:
    width: "{sizing.avatar-lg}"
    height: "{sizing.avatar-lg}"
    borderRadius: "{rounded.avatar-lg}"
    backgroundColor: "{colors.surface-raised}"
    # used in profile headers, friend-request cards
  avatar-group-stack:
    # render up to 3 overlapping avatar-sm circles, each offset by -10dp
    overlapOffset: -10
    borderWidth: 2
    borderColor: "{colors.canvas}"

  # ── Presence dot ─────────────────────────────────────────────────────────
  presence-dot-online:
    width: "{sizing.presence-dot}"
    height: "{sizing.presence-dot}"
    borderRadius: 9999
    backgroundColor: "{colors.online}"
    borderWidth: 2
    borderColor: "{colors.canvas}"
    position: "absolute"
    bottom: 0
    right: 0
  presence-dot-offline:
    backgroundColor: "{colors.offline}"

  # ── Badges ────────────────────────────────────────────────────────────────
  badge-unread:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-on-primary}"
    typography: "{typography.body-sm-medium}"
    borderRadius: "{rounded.chip}"
    minWidth: 18
    height: 18
    paddingHorizontal: 4
    # shows unread message count; hides when 0
  badge-mention:
    backgroundColor: "{colors.accent}"
    # same shape as badge-unread; shown when @mentioned
  badge-muted:
    backgroundColor: "transparent"
    # replace unread badge with a mute icon in {colors.text-tertiary}

  # ── Reaction Chip ─────────────────────────────────────────────────────────
  reaction-chip:
    backgroundColor: "{colors.surface-raised}"
    borderRadius: "{rounded.chip}"
    height: "{sizing.reaction-chip-h}"
    paddingHorizontal: 10
    flexDirection: "row"
    alignItems: "center"
    gap: 4
    # left: emoji glyph 16dp; right: count {body-sm} {text-secondary}
  reaction-chip-active:
    backgroundColor: "{colors.primary-soft}"
    borderWidth: 1
    borderColor: "{colors.primary}"
    # indicates current user has reacted with this emoji

  # ── Typing Indicator ──────────────────────────────────────────────────────
  typing-indicator:
    backgroundColor: "{colors.bubble-received}"
    borderRadius: "18 18 18 4"
    paddingVertical: 12
    paddingHorizontal: 16
    alignSelf: "flex-start"
    flexDirection: "row"
    gap: 4
    # contains 3 dots (size {sizing.typing-dot}, color {colors.typing})
    # animated: each dot bounces sequentially with 200ms offset
    dotAnimation: "bounce"
    dotDuration: 600          # ms per full bounce cycle

  # ── Composer Bar ─────────────────────────────────────────────────────────
  composer-bar:
    backgroundColor: "{colors.surface}"
    borderTopWidth: 1
    borderTopColor: "{colors.border}"
    paddingVertical: "{spacing.composer-h}"
    paddingHorizontal: "{spacing.base}"
    flexDirection: "row"
    alignItems: "flex-end"
    gap: "{spacing.sm}"
    # Layout: [attach-icon] [text-input] [send-button]
  composer-input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-lg}"
    borderRadius: "{rounded.input}"
    borderWidth: 1
    borderColor: "{colors.border-input}"
    paddingVertical: 10
    paddingHorizontal: 16
    minHeight: 40
    maxHeight: 120           # expands up to ~5 lines then scrolls
    flex: 1
  composer-input-focused:
    borderColor: "{colors.border-input-focus}"
  composer-send-button:
    width: 40
    height: 40
    borderRadius: 9999
    backgroundColor: "{colors.primary}"
    alignItems: "center"
    justifyContent: "center"
    # contains a send icon {icon-md} {text-on-primary}
  composer-send-button-disabled:
    backgroundColor: "{colors.surface-raised}"
    # icon color switches to {text-tertiary}
  composer-attach-button:
    width: "{sizing.hit-min}"
    height: "{sizing.hit-min}"
    alignItems: "center"
    justifyContent: "center"
    # paperclip icon {icon-lg} {text-secondary}

  # ── Chat Header ───────────────────────────────────────────────────────────
  chat-header:
    backgroundColor: "{colors.surface}"
    height: "{sizing.header-height}"
    borderBottomWidth: 1
    borderBottomColor: "{colors.border}"
    flexDirection: "row"
    alignItems: "center"
    paddingHorizontal: "{spacing.base}"
    gap: "{spacing.sm}"
    # [back-chevron] [avatar-sm + presence] [name + subtitle] [call | video | more-icon]
    # name: {heading-md} {text-primary}
    # subtitle: "{N} members" or "Online" in {body-sm} {text-secondary}

  # ── Buttons ───────────────────────────────────────────────────────────────
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-on-primary}"
    typography: "{typography.body-md-medium}"
    borderRadius: "{rounded.chip}"
    paddingVertical: 12
    paddingHorizontal: 24
    height: "{sizing.hit-min}"
  button-primary-pressed:
    backgroundColor: "{colors.primary-deep}"
  button-primary-disabled:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-tertiary}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.body-md-medium}"
    borderRadius: "{rounded.chip}"
    borderWidth: 1.5
    borderColor: "{colors.primary}"
    paddingVertical: 11
    paddingHorizontal: 24
    height: "{sizing.hit-min}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-secondary}"
    typography: "{typography.body-md}"
    borderRadius: "{rounded.chip}"
    paddingVertical: 12
    paddingHorizontal: 24
    height: "{sizing.hit-min}"
  button-danger:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.error}"
    typography: "{typography.body-md-medium}"
    borderRadius: "{rounded.chip}"
    paddingVertical: 12
    paddingHorizontal: 24
    height: "{sizing.hit-min}"
  button-icon:
    width: "{sizing.hit-min}"
    height: "{sizing.hit-min}"
    borderRadius: 9999
    backgroundColor: "{colors.surface-raised}"
    alignItems: "center"
    justifyContent: "center"

  # ── Text Inputs ───────────────────────────────────────────────────────────
  text-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
    borderRadius: "{rounded.md}"
    borderWidth: 1
    borderColor: "{colors.border-input}"
    paddingVertical: 12
    paddingHorizontal: 16
    height: "{sizing.hit-min}"
  text-input-focused:
    borderColor: "{colors.border-input-focus}"
  text-input-error:
    borderColor: "{colors.error}"
  text-input-label:
    typography: "{typography.body-sm-medium}"
    color: "{colors.text-secondary}"
    marginBottom: 6
  text-input-helper:
    typography: "{typography.body-sm}"
    color: "{colors.text-tertiary}"
    marginTop: 4
  text-input-error-label:
    typography: "{typography.body-sm}"
    color: "{colors.error}"
    marginTop: 4

  # ── Sheet & Modal ─────────────────────────────────────────────────────────
  bottom-sheet:
    backgroundColor: "{colors.surface}"
    borderTopLeftRadius: "{rounded.sheet}"
    borderTopRightRadius: "{rounded.sheet}"
    elevation: "{elevation.lg}"
    # drag handle: 36x4dp rounded pill in {colors.border} centered, 8dp top margin
  modal:
    backgroundColor: "{colors.surface-raised}"
    borderRadius: "{rounded.modal}"
    marginHorizontal: "{spacing.base}"
    elevation: "{elevation.lg}"
    padding: "{spacing.xl}"
  scrim:
    backgroundColor: "{colors.surface-overlay}"

  # ── Friend Request Card ───────────────────────────────────────────────────
  friend-card:
    backgroundColor: "{colors.surface}"
    borderRadius: "{rounded.card}"
    padding: "{spacing.base}"
    flexDirection: "row"
    alignItems: "center"
    gap: "{spacing.md}"
    borderWidth: 1
    borderColor: "{colors.border}"
    elevation: "{elevation.sm}"
    # [avatar-md + presence] [name {heading-sm} + phone/email {body-sm}] [Add | ✓ button]

  # ── Empty State ───────────────────────────────────────────────────────────
  empty-state:
    alignItems: "center"
    justifyContent: "center"
    padding: "{spacing.xxl}"
    gap: "{spacing.md}"
    # icon: {icon-xl} teal tint; headline: {heading-md}; body: {body-md} {text-secondary}
    # optional CTA: {button-primary}

  # ── Skeleton Loader ───────────────────────────────────────────────────────
  skeleton:
    backgroundColor: "{colors.surface-raised}"
    borderRadius: "{rounded.sm}"
    # animated: shimmer left-to-right in 1200ms loop using LinearGradient
    # shimmer highlight: rgba(255,255,255,0.06)

  # ── Tab Bar ───────────────────────────────────────────────────────────────
  tab-bar:
    backgroundColor: "{colors.surface}"
    height: "{sizing.tab-bar-height}"
    borderTopWidth: 1
    borderTopColor: "{colors.border}"
    flexDirection: "row"
    paddingBottom: "{spacing.safe-bottom}"  # adjust for home indicator
    elevation: "{elevation.md}"
  tab-item:
    flex: 1
    alignItems: "center"
    justifyContent: "center"
    gap: 2
    # icon: {icon-md} {text-tertiary} inactive / {primary} active
    # label: {caption} {text-tertiary} inactive / {body-sm-medium} {primary} active
  tab-item-active:
    # active indicator: 3dp wide horizontal pill in {primary} above icon

  # ── FAB ──────────────────────────────────────────────────────────────────
  fab:
    width: 56
    height: 56
    borderRadius: 9999
    backgroundColor: "{colors.primary}"
    elevation: "{elevation.fab}"
    alignItems: "center"
    justifyContent: "center"
    position: "absolute"
    bottom: 80           # above tab bar
    right: "{spacing.base}"
    # icon: {icon-lg} {text-on-primary} — compose / new chat

  # ── Sync Status Banner ────────────────────────────────────────────────────
  sync-banner:
    backgroundColor: "{colors.warning-bg}"
    paddingVertical: 6
    paddingHorizontal: "{spacing.base}"
    flexDirection: "row"
    alignItems: "center"
    gap: "{spacing.xs}"
    # icon {icon-sm} {warning}; text {body-sm} {warning} — "Reconnecting…" or "Offline"
  sync-banner-error:
    backgroundColor: "{colors.error-bg}"
    # icon + text in {error}

---

## Overview

Leado is a React Native **dark-first** chat and social app. The visual language is purposeful and minimal: a near-black canvas (`{colors.canvas}`) surfaces two tiers of elevated content (`{colors.surface}` for list screens, `{colors.surface-raised}` for modals and action sheets). A single accent — a teal-to-cyan gradient (`{colors.primary}` → `{colors.primary-gradient-end}`) — carries all interactive affordances: sent bubbles, FAB, active tabs, focused inputs, and primary CTAs. Everything else recedes into slate and ink tones, giving the conversation content maximum visual presence.

The design is **message-centric**: screens are built outward from the message bubble, not the other way around. Typography is Inter variable at practical mobile sizes (11–28dp). Touch targets meet WCAG AA (44dp minimum). Animations are functional, not decorative — micro-interactions at 100–150ms, layout transitions at 220ms.

**Key Characteristics:**
- Dark-first two-surface system: `{colors.canvas}` base → `{colors.surface}` elevated → `{colors.surface-raised}` overlay
- Single gradient accent (teal → sky) used sparingly and consistently — only on sent bubbles, FABs, primary CTAs, and active indicators
- Inter variable as the universal typeface; no display fonts — mobile reading distances demand clarity over personality
- Pill-shaped elements (`{rounded.chip}` / `9999`) for inputs, reaction chips, badges, and CTAs; `{rounded.md}` for cards and bubbles
- Presence-aware avatars with online dot (`{colors.online}`) — always composited over the avatar bottom-right corner
- `{sizing.hit-min}` (44dp) enforced as the floor for every interactive element

---

## Colors

### Brand & Accent
- **Teal Primary** (`{colors.primary}` `#00C9A7`): The single brand accent. Sent message bubbles, primary buttons, focused input borders, active tab indicators, unread count badges, FAB background. It appears only on interactive/active surfaces — never as decorative fill.
- **Deep Teal** (`{colors.primary-deep}` `#00A389`): Pressed-state for primary buttons and sent bubbles on long-press.
- **Teal Soft** (`{colors.primary-soft}` `#00C9A726`): 15% teal — background tint for active reaction chips and mention highlights.
- **Gradient End** (`{colors.primary-gradient-end}` `#0EA5E9`): Sky blue endpoint for linear gradients used on the FAB and hero-style CTA areas.
- **Accent Indigo** (`{colors.accent}` `#818CF8`): Friend-request notifications, group-type icons, secondary badge color when teal is already in use.

### Canvas / Surface
- **Canvas** (`{colors.canvas}` `#0F1117`): Screen background. Matches the OS dark mode expectation. Nothing sits at this depth except literal screen content.
- **Surface** (`{colors.surface}` `#1A1D27`): List screens, bottom tab bar, chat header, bottom composer bar. One step elevated from canvas.
- **Surface Raised** (`{colors.surface-raised}` `#232636`): Modals, action sheets, received message bubbles, reaction chips, skeleton loaders. Two steps elevated.
- **Surface Overlay** (`{colors.surface-overlay}`): 60% opacity dark scrim behind modal-level content.

### Bubbles
- **Sent fill** (`{colors.bubble-sent}`): Teal — visually connects outgoing messages to the brand accent.
- **Sent text** (`{colors.bubble-sent-text}`): White — max contrast on teal.
- **Received fill** (`{colors.bubble-received}`): Surface Raised — low-profile, never competes with sent teal.
- **Received text** (`{colors.bubble-received-text}`): `#E2E8F0` — slightly softer than primary text to keep hierarchy clear.
- **Pending** (`{colors.bubble-pending}`): 40% teal — sent bubble dimmed to show message is in-flight.

### Text Hierarchy
- **Primary** (`{colors.text-primary}` `#F1F5F9`): All main content text; conversation names, message bodies.
- **Secondary** (`{colors.text-secondary}` `#94A3B8`): Timestamps, message previews in list, metadata.
- **Tertiary** (`{colors.text-tertiary}` `#64748B`): Placeholder copy, disabled labels, system message text.
- **Link / Mention** (`{colors.text-link}` `#38BDF8`): @mentions, inline URLs, phone numbers in messages.

### Semantic
- **Online** (`{colors.online}` `#22C55E`): Presence dot for active users. Also used in sync-confirmed status.
- **Offline** (`{colors.offline}` `#6B7280`): Presence dot for offline users.
- **Success** (`{colors.success}`): "Message delivered", "Friend added" confirmations.
- **Warning** (`{colors.warning}`): Sync reconnecting banner, rate-limit alerts.
- **Error** (`{colors.error}`): Failed message bubble border, form validation, delete-action text.

---

## Typography

### Font Family
**Inter** (via `expo-font` or `@react-native-google-fonts/inter`). Required weights: 400 Regular, 500 Medium, 600 SemiBold, 700 Bold. Load all four at app startup — do not lazy-load to avoid FOUT on navigation.

Fallback: `System` (San Francisco on iOS, Roboto on Android).

**Space Mono 400** for monospaced elements (phone numbers, token debug). Optional — omit if not shipping a developer/debug view.

### Scale

| Token | Size | Weight | Line Height | Letter Spacing | Use in Leado |
|---|---|---|---|---|---|
| `{typography.display}` | 28dp | 700 | 34dp | -0.5 | Screen titles, empty-state headlines |
| `{typography.heading-lg}` | 22dp | 600 | 28dp | -0.3 | Section headers, modal titles, profile name |
| `{typography.heading-md}` | 18dp | 600 | 24dp | -0.2 | Chat screen header name, settings group title |
| `{typography.heading-sm}` | 16dp | 600 | 22dp | -0.1 | Conversation row name (unread), card title |
| `{typography.body-lg}` | 16dp | 400 | 24dp | 0 | Message bubble text — primary reading size |
| `{typography.body-md}` | 14dp | 400 | 20dp | 0 | Conversation preview, form inputs |
| `{typography.body-md-medium}` | 14dp | 500 | 20dp | 0 | Sender name above received bubble |
| `{typography.body-sm}` | 12dp | 400 | 16dp | +0.1 | Timestamps, metadata, reaction counts |
| `{typography.body-sm-medium}` | 12dp | 500 | 16dp | +0.1 | Tab labels, pill chip labels |
| `{typography.caption}` | 11dp | 400 | 14dp | +0.2 | Legal, sync-state fine print |
| `{typography.mono}` | 13dp | 400 | 20dp | 0 | Phone numbers, token display |

### Principles
- **Message bodies use `{typography.body-lg}`** (16dp) — never 14dp. Thumbs at arm's length require a comfortable reading size.
- **Timestamps use `{typography.body-sm}`** — they are metadata, not content. Keep them visually quiet in `{colors.text-secondary}`.
- **No decorative display fonts.** Inter at 28dp is the ceiling. Chat is functional, not editorial.
- **Positive letter-spacing on small sizes**: `+0.1` on 12dp and `+0.2` on 11dp improves legibility on dense list rows.
- **Negative letter-spacing on large sizes**: `-0.5` on 28dp and `-0.3` on 22dp keeps headings from feeling loose.

---

## Layout

### Screen Architecture
Every screen in Leado fits one of four layout patterns:

| Pattern | Screens | Key measurements |
|---|---|---|
| **List** | Conversation list, Friends, Room members | FlatList over `{colors.canvas}`; rows `{sizing.hit-min}` min height; sticky header `{sizing.header-height}` |
| **Chat** | Chat/room screen | KeyboardAvoidingView; messages FlatList inverted; composer bar pinned bottom `{sizing.composer-height}` + safe area |
| **Profile / Detail** | User profile, Room detail | ScrollView; header avatar `{sizing.avatar-xxl}` center; sections in `{colors.surface}` cards |
| **Sheet / Modal** | Action sheet, media picker, reaction picker | Bottom sheet over scrim; `{rounded.sheet}` top corners; max-height 85% vh |

### Spacing System
Base unit: **4dp**. All spacing tokens are multiples of 4.

- `{spacing.xxs}` (2) — icon internal padding, hairline gaps
- `{spacing.xs}` (4) — between inline elements (icon + label, reaction emoji + count)
- `{spacing.sm}` (8) — gap between composer elements, between avatar and text in bubble
- `{spacing.md}` (12) — card internal gap, between label and input
- `{spacing.base}` (16) — screen edge padding, list row horizontal padding
- `{spacing.lg}` (20) — between sections inside a card
- `{spacing.xl}` (24) — card padding, modal padding
- `{spacing.xxl}` (32) — between major sections on profile screens
- `{spacing.section}` (48) — empty state vertical breathing room

### Chat Screen Layout
```
┌─────────────────────────────────┐  height: {header-height} 56dp
│  ← [avatar][name][status]  ⋯  │  {surface} background
├─────────────────────────────────┤
│                                 │  flex: 1 — inverted FlatList
│   [received bubble]             │  paddingHorizontal: {base} 16dp
│              [sent bubble]      │  bubble maxWidth: 72% of screen
│   [typing indicator]            │
│                                 │
├─────────────────────────────────┤
│  📎  [  composer input  ]  ▶   │  height: {composer-height} 52dp
│                                 │  + safe area bottom {safe-bottom}
└─────────────────────────────────┘
```

### Conversation List Row Layout
```
┌──────────────────────────────────────────────────────────┐
│  [avatar-md]  [Room name {heading-sm}]    [12:34 {body-sm}] │
│   + dot      [Preview text {body-md}]     [● 3 unread]    │
└──────────────────────────────────────────────────────────┘
  paddingV: {list-row-h} 12dp
  paddingH: {list-row-v} 16dp
  avatar gap: {avatar-gap} 12dp
```

---

## Bubble System

Bubbles are the core interactive unit. They follow a strict direction + state matrix:

| State | Sent | Received |
|---|---|---|
| Default | `{bubble-sent}` teal, right-aligned | `{bubble-received}` dark, left-aligned |
| Pending | `{bubble-sent-pending}` 40% teal + clock icon | — |
| Failed | `{bubble-sent-failed}` error-border teal + retry icon | — |
| Selected | overlay `{colors.ripple}` tint | overlay `{colors.ripple}` tint |

### Border Radius Rules
React Native requires four separate `borderRadius` props for asymmetric rounding (or use the `borderTopLeftRadius` etc. longhand):

- **Sent bubble**: `{ topLeft: 18, topRight: 18, bottomRight: 4, bottomLeft: 18 }` — the "tail" is bottom-right
- **Received bubble**: `{ topLeft: 18, topRight: 18, bottomRight: 18, bottomLeft: 4 }` — the "tail" is bottom-left
- **Consecutive sent/received**: Remove the tail radius when the next message in the same group is from the same sender (bubble-grouping pattern). Only the last bubble in a sender group shows the tail.

### Media Bubbles
- **Image**: `{bubble-media}` — borderRadius `{rounded.md}`, full-width up to `{sizing.media-thumb}` (200dp), maintain aspect ratio. Tap → full-screen modal.
- **Video**: Same as image with a centered play icon overlay.
- **File**: `{bubble-file}` row — file-type icon left, filename + size right. Tap → share sheet.

### Sender Name
- Show sender name (`{typography.body-md-medium}` `{colors.primary}`) above received bubbles in **group rooms only**.
- Never show sender name in private (DM) rooms.
- Never show sender name above sent bubbles.

### Timestamp & Read Receipts
- Timestamp (`{typography.body-sm}` `{colors.text-secondary}`) always bottom-right of bubble.
- Read receipt ticks (inside sent bubbles, bottom-right of timestamp):
  - Single grey tick: delivered to server (`ack` received)
  - Double grey ticks: delivered to device (not yet implemented server-side — omit until backend supports)
  - Double teal ticks: read (not yet implemented — omit)

---

## Presence System

Every avatar in a conversation row or chat header carries an optional presence dot.

| State | Dot color | Logic |
|---|---|---|
| Online | `{colors.online}` `#22C55E` | `user_online_{id}` cache key is `True` |
| Offline | `{colors.offline}` `#6B7280` | Cache key absent or `False` |

> ⚠️ **Multi-device caveat**: The backend presence key is per-user, not per-device. Don't show "Offline" the instant a WebSocket closes — wait for the 60s TTL to expire before flipping the dot. See `05_engineering_stack.md §Known Issues #4`.

---

## Animation & Motion

All animations use **Reanimated 2/3** (`useSharedValue`, `useAnimatedStyle`). Fall back to React Native `Animated` only if Reanimated is unavailable.

| Interaction | Duration | Easing | Notes |
|---|---|---|---|
| Bubble appear (new message) | `{animation.fast}` 150ms | `easeOut` | Scale from 0.85 → 1.0 + opacity 0 → 1 |
| Typing indicator dots | `{animation.slow}` 350ms cycle | `easeInOut` | Each dot phase-offset by 120ms |
| Reaction chip pop | spring `{animation.spring}` | damping 18 stiffness 200 | Scale 0 → 1 with bounce |
| Bottom sheet slide-in | `{animation.standard}` 220ms | `easeOut` | translateY from sheet height → 0 |
| Screen transition | `{animation.standard}` 220ms | `easeInOut` | React Navigation stack slide |
| FAB scale on press | `{animation.micro}` 100ms | `easeIn` | Scale 1.0 → 0.92 → 1.0 |
| Skeleton shimmer | 1200ms | linear loop | LinearGradient left-to-right |
| Optimistic bubble dimming | `{animation.fast}` 150ms | `easeOut` | opacity → 0.4 when pending |

---

## Sync & Offline States

The Leado client is local-first (WatermelonDB). The UI must reflect sync state:

| State | Indicator | Component |
|---|---|---|
| WebSocket connected | No banner | — |
| WebSocket reconnecting | `{sync-banner}` yellow — "Reconnecting…" | Top of chat screen |
| Fully offline | `{sync-banner-error}` red — "No internet connection" | Top of chat screen |
| Message pending (sending) | `{bubble-sent-pending}` dimmed + clock icon | Bubble |
| Message failed | `{bubble-sent-failed}` error border + retry icon | Bubble |
| Initial skeleton load | `{skeleton}` shimmer rows | Conversation list |

---

## Read-Receipt & Delivery Icons

Insert these inside sent bubbles only, to the right of the timestamp:

| Icon | Meaning | Color |
|---|---|---|
| `⏱` clock (16dp) | Pending — not yet acked by server | `{colors.text-tertiary}` |
| `✓` single check | Acked — server confirmed (`ack` frame received) | `{colors.text-secondary}` |
| `✓✓` double check | Delivered to device (future — not yet backend-supported) | `{colors.text-secondary}` |
| `✓✓` double check teal | Read (future) | `{colors.primary}` |

---

## Do's and Don'ts

### Do
- Use `{colors.primary}` (teal) only for **active/interactive** elements. Sent bubbles, primary CTA, focused input, active tab, unread badge — that is the exhaustive list.
- Set `minHeight: {sizing.hit-min}` (44dp) on every touchable element — including small icon buttons.
- Use `{typography.body-lg}` (16dp) inside message bubbles. Never use 14dp for message body text.
- Apply `{rounded.chip}` (9999) to all pills: badges, reaction chips, composer input, tab pills, CTA buttons.
- Show **sender name** above received bubbles only in group rooms and only for the first bubble in a sender group.
- Animate optimistic messages immediately — insert the bubble with `{bubble-sent-pending}` state before the WebSocket ack arrives.
- Use the inverted `FlatList` pattern for the chat screen (`inverted={true}`) — scroll-to-bottom is free.
- Apply `KeyboardAvoidingView` with `behavior="padding"` on iOS, `behavior="height"` on Android for the composer.

### Don't
- Don't use `{colors.primary}` (teal) as a background fill for cards, sections, or headers. It is accent-only.
- Don't render sender names in private (DM) rooms — it's always a 1:1 context.
- Don't use light-mode colors anywhere — Leado is dark-first and does not ship a light theme in v1.
- Don't render the presence dot as always-online or always-offline — wire it to the actual cache state. A stale "online" dot destroys user trust.
- Don't resize bubbles below `maxWidth: 72%` of screen width — narrow bubbles with long words cause excessive line-breaking.
- Don't apply `elevation` or `shadow` to message bubbles — bubbles have no depth, only fill color.
- Don't show "read" double-teal ticks yet — the backend does not support per-user read state. Showing false read receipts is a product integrity issue.
- Don't batch more than 20dp of padding inside a bubble — the 10dp vertical + 12dp horizontal in `{bubble-sent}` is already validated for readability.

---

## Component State Matrix

| Component | Default | Pressed | Focused | Disabled | Error |
|---|---|---|---|---|---|
| `button-primary` | teal fill | deep teal fill | — | surface-raised + tertiary text | — |
| `text-input` | surface bg + border | — | teal border | — | error border |
| `composer-input` | canvas bg + subtle border | — | teal border | — | — |
| `composer-send-button` | teal | deep teal | — | surface-raised | — |
| `conversation-row` | canvas bg | ripple overlay | — | — | — |
| `reaction-chip` | surface-raised | scale 0.92 | — | — | — |
| `reaction-chip-active` | primary-soft + teal border | scale 0.92 | — | — | — |

---

## Iteration Guide

1. **Start with bubbles.** Every other component serves the conversation — get the bubble right first (`bubble-sent`, `bubble-received`, `bubble-media`, `bubble-file`).
2. **Reference tokens directly.** Do not hard-code hex values in component styles. Use `colors.primary`, `spacing.base`, `typography.body-lg` etc.
3. **Test at 375dp width (iPhone SE / Android compact).** If the bubble layout breaks at 375dp, it will break for a significant portion of users.
4. **Optimistic-first.** Every message action (send, react, delete) should show local state change immediately, then reconcile with server response.
5. **Check `{sizing.hit-min}` (44dp) before every PR.** Run a visual scan of all touchable elements and measure their effective tap target.
6. **Keep `{colors.primary}` (teal) scarce.** If a screen has more than 3–4 distinct teal elements visible simultaneously, something has been over-accented.
7. **Animate presence transitions.** When the presence dot flips online → offline, crossfade the dot color over `{animation.standard}` 220ms — instant color changes read as glitches.
8. **Never block the composer.** If a network error occurs, show `{sync-banner-error}` above the list but keep the composer fully functional for optimistic local send.

---

## Known Gaps

- **Light mode tokens** are not defined in v1. The system is dark-first. If a light theme is required later, map each surface token to a light equivalent (canvas → #FFFFFF, surface → #F8FAFC, etc.) and add a `useColorScheme` switcher.
- **Animation timing for `bubble-appear` on Android** needs device testing — Reanimated layout animations interact with `FlatList` in ways that require `Easing.out(Easing.cubic)` tuning.
- **Bubble grouping rules** (removing the tail radius when consecutive same-sender) are defined here but require a `isSameGroup(prevMsg, currMsg)` utility in the FlatList `renderItem` — not yet in the codebase.
- **Read receipts (delivered + read)** are UI-ready (ticks defined above) but gated on backend delivering per-user delivery/read events. Do not activate the double-tick UI until the server contract is confirmed.
- **Reaction emoji picker** sheet component is referenced but not fully specified — define emoji grid layout and search input in a follow-up design doc.
- **Dark-mode-only**: The `expo-system-ui` `backgroundColor` in `app.json` must be set to `{colors.canvas}` (`#0F1117`) to prevent the status bar flash on launch.