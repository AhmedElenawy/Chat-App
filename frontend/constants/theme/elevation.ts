/**
 * constants/theme/elevation.ts
 *
 * Platform-aware shadow/elevation tokens from design.md §elevation.
 * Apply BOTH the Android `elevation` value AND the iOS shadow* props together
 * in every StyleSheet that needs depth.
 *
 * Usage:
 *   StyleSheet.create({
 *     card: { ...elevation.sm, borderRadius: rounded.card }
 *   })
 *
 * Design ref: guidelines/design.md §elevation
 */

import { Platform, ViewStyle } from 'react-native';

type ElevationStyle = Pick<
  ViewStyle,
  'elevation' | 'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius'
>;

const makeElevation = (
  androidElevation: number,
  shadowColor: string,
  offsetY: number,
  opacity: number,
  radius: number,
): ElevationStyle =>
  Platform.select({
    android: { elevation: androidElevation, shadowColor },
    ios: {
      shadowColor,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
    default: {},
  }) as ElevationStyle;

export const elevation = {
  /** No shadow. Default for message bubbles and list rows. */
  none: makeElevation(0, 'transparent', 0, 0, 0),

  /** Subtle — list row cards, friend-cards. */
  sm: makeElevation(2, '#000000', 1, 0.18, 2),

  /** Medium — bottom sheets, bottom tab bar. */
  md: makeElevation(4, '#000000', 2, 0.22, 6),

  /** Large — modals, action sheets. */
  lg: makeElevation(8, '#000000', 4, 0.28, 12),

  /**
   * FAB — teal-tinted shadow to connect the button to the brand accent.
   * Design ref: design.md §elevation.fab
   */
  fab: makeElevation(6, '#00C9A7', 3, 0.4, 8),
} as const;

export type ElevationToken = keyof typeof elevation;
