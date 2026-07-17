/**
 * constants/theme/spacing.ts
 *
 * Spacing tokens from design.md §spacing frontmatter.
 * All values are dp (React Native logical pixels). Base grid = 4dp.
 *
 * Design ref: guidelines/design.md §spacing
 */

export const spacing = {
  // ── Base grid ──────────────────────────────────────────────────────────
  /** 2dp — hairline gaps, icon internal padding. */
  xxs: 2,
  /** 4dp — between inline elements (icon + label, emoji + count). */
  xs: 4,
  /** 8dp — gap between composer elements, between avatar and bubble text. */
  sm: 8,
  /** 12dp — card internal gap, between label and input field. */
  md: 12,
  /** 16dp — screen edge padding, list row horizontal padding. */
  base: 16,
  /** 20dp — between sections inside a card. */
  lg: 20,
  /** 24dp — card padding, modal padding. */
  xl: 24,
  /** 32dp — between major sections on profile screens. */
  xxl: 32,
  /** 40dp — larger section separation. */
  xxxl: 40,
  /** 48dp — empty-state vertical breathing room. */
  section: 48,

  // ── Component-specific aliases (named for the slot they fill) ──────────
  /** Vertical padding inside message bubble (top + bottom). */
  bubbleH: 10,
  /** Horizontal padding inside message bubble (left + right). */
  bubbleV: 12,
  /** Composer bar vertical padding (wrapping the input row). */
  composerH: 12,
  /** Conversation-list row top + bottom padding. */
  listRowH: 12,
  /** Conversation-list row left + right padding. */
  listRowV: 16,
  /** Gap between avatar and the text content column in a list row. */
  avatarGap: 12,
  /**
   * Safe-area bottom inset for devices with a home indicator.
   * Add to {composerHeight} or {tabBarHeight} as paddingBottom.
   */
  safeBottom: 34,
} as const;

export type SpacingToken = keyof typeof spacing;
