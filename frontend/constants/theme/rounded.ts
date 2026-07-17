/**
 * constants/theme/rounded.ts
 *
 * Border-radius tokens from design.md §rounded frontmatter.
 * All values are dp.
 *
 * Design ref: guidelines/design.md §rounded
 */

export const rounded = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  /**
   * Sent-message bubble top corners (topLeft 18, topRight 18, bottomRight 4, bottomLeft 18).
   * The "tail" is bottom-right for sent bubbles.
   * Apply with individual borderRadius props, not this single value.
   */
  bubbleSent: 18,
  /**
   * Received-message bubble (topLeft 18, topRight 18, bottomRight 18, bottomLeft 4).
   * The "tail" is bottom-left for received bubbles.
   */
  bubbleReceived: 18,
  /** Always full circle — avatars. */
  avatarSm: 9999,
  avatarLg: 9999,
  /** Composer text input pill shape. */
  input: 24,
  /** Reaction chips, filter pills, badges, CTA buttons. */
  chip: 9999,
  /** Bottom-sheet top corners. */
  sheet: 20,
  /** Modal card corners. */
  modal: 20,
  /** Standard card (friend-card, room-detail card). */
  card: 16,
} as const;

export type RoundedToken = keyof typeof rounded;
