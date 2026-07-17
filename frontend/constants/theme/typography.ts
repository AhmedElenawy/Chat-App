/**
 * constants/theme/typography.ts
 *
 * ALL typography tokens from design.md §Typography.
 * Font family strings match the names exported by @expo-google-fonts/inter.
 * All sizes are in dp (React Native logical pixels).
 *
 * Design ref: guidelines/design.md §Typography
 *
 * IMPORTANT: All four Inter weights + Space Mono MUST be loaded via useFonts
 * in app/_layout.tsx before these values are used. See that file for the font
 * map. Loading is at startup — do NOT lazy-load (causes FOUT).
 */

import { TextStyle } from 'react-native';

// ── Font family name constants ─────────────────────────────────────────────
// These strings must exactly match the keys passed to useFonts().
export const FontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  mono: 'SpaceMono_400Regular',
} as const;

// ── Typography scale ───────────────────────────────────────────────────────
// Every token maps to a partial TextStyle so it can be spread directly into
// StyleSheet definitions: e.g.  { ...typography.bodyLg, color: colors.textPrimary }

export const typography = {
  /**
   * 28dp / 700 / lh 34 / ls -0.5
   * Use: screen titles, empty-state headlines.
   */
  display: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
  } satisfies TextStyle,

  /**
   * 22dp / 600 / lh 28 / ls -0.3
   * Use: section headers, modal titles, profile name.
   */
  headingLg: {
    fontFamily: FontFamily.semiBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
  } satisfies TextStyle,

  /**
   * 18dp / 600 / lh 24 / ls -0.2
   * Use: chat screen header room name, settings group title.
   */
  headingMd: {
    fontFamily: FontFamily.semiBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
  } satisfies TextStyle,

  /**
   * 16dp / 600 / lh 22 / ls -0.1
   * Use: conversation-list row name (unread state), card titles.
   */
  headingSm: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.1,
  } satisfies TextStyle,

  /**
   * 16dp / 400 / lh 24 / ls 0
   * Use: message bubble body — primary reading size. Never use bodyMd in bubbles.
   */
  bodyLg: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  } satisfies TextStyle,

  /**
   * 14dp / 400 / lh 20 / ls 0
   * Use: conversation list preview snippet, form inputs.
   */
  bodyMd: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  } satisfies TextStyle,

  /**
   * 14dp / 500 / lh 20 / ls 0
   * Use: sender name above received bubble, unread room name.
   */
  bodyMdMedium: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  } satisfies TextStyle,

  /**
   * 12dp / 400 / lh 16 / ls +0.1
   * Use: timestamps, metadata, reaction counts.
   */
  bodySm: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  } satisfies TextStyle,

  /**
   * 12dp / 500 / lh 16 / ls +0.1
   * Use: tab labels, pill chip text, read-receipt labels.
   */
  bodySmMedium: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  } satisfies TextStyle,

  /**
   * 11dp / 400 / lh 14 / ls +0.2
   * Use: legal fine print, sync-state labels.
   */
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.2,
  } satisfies TextStyle,

  /**
   * 13dp / 400 / lh 20 / ls 0  —  SpaceMono
   * Use: phone number display, device token debug view.
   */
  mono: {
    fontFamily: FontFamily.mono,
    fontSize: 13,
    lineHeight: 20,
    letterSpacing: 0,
  } satisfies TextStyle,
} as const;

export type TypographyToken = keyof typeof typography;
