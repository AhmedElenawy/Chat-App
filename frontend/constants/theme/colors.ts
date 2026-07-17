/**
 * constants/theme/colors.ts
 *
 * ALL color tokens from design.md §Colors frontmatter.
 * Do not hard-code hex values anywhere in the app — import from here.
 *
 * Design ref: guidelines/design.md §Colors
 */

export const colors = {
  // ── Primary brand ──────────────────────────────────────────────────────
  /** Teal-mint. Sent bubbles, FAB, active tab, focused input, unread badge. */
  primary: '#00C9A7',
  /** Pressed / deeper teal. Button pressed state. */
  primaryDeep: '#00A389',
  /** Teal at 15% opacity. Active reaction chip bg, mention highlight. */
  primarySoft: '#00C9A726',
  /** Gradient start (same as primary). */
  primaryGradientStart: '#00C9A7',
  /** Sky blue — gradient end for linear gradient CTAs and hero accents. */
  primaryGradientEnd: '#0EA5E9',

  // ── Accent ─────────────────────────────────────────────────────────────
  /** Indigo. Friend-request badge, group-room icons. */
  accent: '#818CF8',
  /** Indigo at 15% opacity. Mention highlight background. */
  accentSoft: '#818CF826',

  // ── Semantic ───────────────────────────────────────────────────────────
  success: '#22C55E',
  successBg: '#22C55E1A',
  warning: '#F59E0B',
  warningBg: '#F59E0B1A',
  error: '#EF4444',
  errorBg: '#EF44441A',
  /** Presence dot — user online. */
  online: '#22C55E',
  /** Presence dot — user offline. */
  offline: '#6B7280',
  /** Typing indicator dot. */
  typing: '#00C9A7',

  // ── Canvas / Surface (dark-first) ──────────────────────────────────────
  /** Screen background. Never put content-level fills here. */
  canvas: '#0F1117',
  /** Cards, bottom sheet, chat list bg, tab bar, header. */
  surface: '#1A1D27',
  /** Modals, popovers, action sheets, received bubbles, skeleton. */
  surfaceRaised: '#232636',
  /** 60% dark scrim behind modal-level content. */
  surfaceOverlay: '#0F111799',

  // ── Bubbles ────────────────────────────────────────────────────────────
  /** Outgoing message fill — teal. */
  bubbleSent: '#00C9A7',
  /** Text inside sent bubble. */
  bubbleSentText: '#FFFFFF',
  /** Incoming message fill. */
  bubbleReceived: '#232636',
  /** Text inside received bubble. */
  bubbleReceivedText: '#E2E8F0',
  /** Sent bubble at 40% opacity while message is pending. */
  bubblePending: '#00C9A766',

  // ── Text ───────────────────────────────────────────────────────────────
  /** Primary readable text on dark canvas. */
  textPrimary: '#F1F5F9',
  /** Timestamps, metadata, subtext. */
  textSecondary: '#94A3B8',
  /** Placeholder, disabled labels. */
  textTertiary: '#64748B',
  /** Text placed on teal (primary) fills. */
  textOnPrimary: '#FFFFFF',
  /** Inline hyperlinks, @mentions. */
  textLink: '#38BDF8',

  // ── Borders & Dividers ─────────────────────────────────────────────────
  /** Hairline dividers between rows. */
  border: '#2D3244',
  /** Even quieter dividers inside cards. */
  borderSubtle: '#1E2236',
  /** Text input resting border. */
  borderInput: '#3B4261',
  /** Text input focused border — teal. */
  borderInputFocus: '#00C9A7',

  // ── Interactive states ─────────────────────────────────────────────────
  /** 8% white — RN TouchableRipple / press overlay. */
  ripple: '#FFFFFF14',
  /** Teal 8% — selected row / active tab background tint. */
  selectedBg: '#00C9A714',
} as const;

export type ColorToken = keyof typeof colors;
