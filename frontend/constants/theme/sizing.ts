/**
 * constants/theme/sizing.ts
 *
 * Fixed-dimension tokens from design.md §sizing frontmatter.
 * All values are dp. These are intentional hard constraints — do not override
 * individual values in component StyleSheets.
 *
 * Design ref: guidelines/design.md §sizing
 */

export const sizing = {
  // ── Avatars ────────────────────────────────────────────────────────────
  avatarXs: 28,
  avatarSm: 36,
  /** Standard size for conversation rows and message sender avatars. */
  avatarMd: 44,
  avatarLg: 56,
  avatarXl: 72,
  /** Profile header hero avatar. */
  avatarXxl: 96,

  // ── Icons ──────────────────────────────────────────────────────────────
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  iconXl: 32,

  // ── Touch targets ──────────────────────────────────────────────────────
  /**
   * 44dp — WCAG AA minimum touch target.
   * Every touchable element must have minHeight + minWidth >= this value.
   */
  hitMin: 44,

  // ── Layout fixed heights ───────────────────────────────────────────────
  /** Composer input bar height (not including safe-area bottom). */
  composerHeight: 52,
  /** Bottom tab bar height (not including safe-area bottom). */
  tabBarHeight: 56,
  /** Navigation header height. */
  headerHeight: 56,

  // ── Presence & status ──────────────────────────────────────────────────
  /** Online/offline indicator circle diameter. */
  presenceDot: 10,
  /** Height of reaction chip row. */
  reactionChipH: 28,
  /** Typing indicator individual dot diameter. */
  typingDot: 8,

  // ── Media bubbles ──────────────────────────────────────────────────────
  /** Max width of image/video in a media bubble. */
  mediaThumb: 200,
  /** Max height of image/video thumbnail in a bubble. */
  mediaThumbH: 160,
  /** File-type icon size inside a file-message bubble. */
  fileIcon: 40,
} as const;

export type SizingToken = keyof typeof sizing;
