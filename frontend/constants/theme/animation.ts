/**
 * constants/theme/animation.ts
 *
 * Animation duration and spring config tokens from design.md §animation.
 * Use with React Native Reanimated 2/3 (useSharedValue, withTiming, withSpring).
 *
 * Design ref: guidelines/design.md §Animation & Motion
 */

import { Easing } from 'react-native-reanimated';

// ── Durations (ms) ────────────────────────────────────────────────────────
export const duration = {
  /** 100ms — icon state swap, FAB press, read-receipt tick appearance. */
  micro: 100,
  /** 150ms — bubble appear, chip press, optimistic bubble dim. */
  fast: 150,
  /** 220ms — screen transition, modal slide-in, presence dot crossfade. */
  standard: 220,
  /** 350ms — typing indicator dots, skeleton fade. */
  slow: 350,
  /** 1200ms — skeleton shimmer loop. */
  shimmer: 1200,
  /** 600ms — full typing indicator dot bounce cycle. */
  typingCycle: 600,
  /** 120ms — phase offset between consecutive typing dots. */
  typingOffset: 120,
} as const;

// ── Easing presets ────────────────────────────────────────────────────────
export const easings = {
  /** Standard easeOut — bubble appear, bottom sheet slide-in. */
  easeOut: Easing.out(Easing.cubic),
  /** Standard easeIn — FAB press. */
  easeIn: Easing.in(Easing.cubic),
  /** Standard easeInOut — screen transition, presence dot. */
  easeInOut: Easing.inOut(Easing.cubic),
  /** Linear — shimmer animation loop. */
  linear: Easing.linear,
} as const;

// ── Spring config ─────────────────────────────────────────────────────────
export const spring = {
  /**
   * Reaction chip pop + general bouncy interactions.
   * damping 18, stiffness 200 — moderate bounce, settles quickly.
   */
  bouncy: {
    damping: 18,
    stiffness: 200,
  },
  /**
   * Gentle spring for smooth-but-bouncy transitions (FAB appear).
   */
  gentle: {
    damping: 22,
    stiffness: 150,
  },
} as const;

// ── Per-interaction specs ─────────────────────────────────────────────────
// Reference these in component animation logic to stay consistent.
export const animationSpec = {
  bubbleAppear: { duration: duration.fast, easing: easings.easeOut },
  bottomSheetSlideIn: { duration: duration.standard, easing: easings.easeOut },
  screenTransition: { duration: duration.standard, easing: easings.easeInOut },
  presenceDotCrossfade: { duration: duration.standard, easing: easings.easeInOut },
  fabPress: { duration: duration.micro, easing: easings.easeIn },
  optimisticDim: { duration: duration.fast, easing: easings.easeOut },
  reactionPop: spring.bouncy,
  fabAppear: spring.gentle,
} as const;
