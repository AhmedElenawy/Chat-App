/**
 * constants/theme.ts
 *
 * Backward-compatibility shim.
 * Re-exports everything from the theme/ directory so that
 * `import { colors, FontFamily } from '@/constants/theme'` works regardless
 * of whether TS resolves this file or the theme/ directory first.
 *
 * New code: import from '@/constants/theme' (resolves here or theme/index.ts).
 * All design tokens live in constants/theme/*.ts files.
 */

// ── Canonical exports (new names) ─────────────────────────────────────────
export { colors, type ColorToken } from './theme/colors';
export { FontFamily, typography, type TypographyToken } from './theme/typography';
export { spacing, type SpacingToken } from './theme/spacing';
export { sizing, type SizingToken } from './theme/sizing';
export { rounded, type RoundedToken } from './theme/rounded';
export { elevation, type ElevationToken } from './theme/elevation';
export { duration, easings, spring, animationSpec } from './theme/animation';

// ── Legacy aliases ─────────────────────────────────────────────────────────
// Keep these until every screen is migrated off the old pattern.
export { colors as Colors } from './theme/colors';
export { rounded as Radius } from './theme/rounded';
export { spacing as Spacing } from './theme/spacing';
