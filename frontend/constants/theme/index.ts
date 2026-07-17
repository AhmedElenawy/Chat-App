/**
 * constants/theme/index.ts
 *
 * Barrel export for the Leado design system.
 * Import everything from here — never import from sub-files directly in components.
 *
 * Usage:
 *   import { colors, typography, spacing, sizing, rounded, elevation, animation } from '@/constants/theme';
 */

export { colors } from './colors';
export type { ColorToken } from './colors';

export { FontFamily, typography } from './typography';
export type { TypographyToken } from './typography';

export { spacing } from './spacing';
export type { SpacingToken } from './spacing';

export { sizing } from './sizing';
export type { SizingToken } from './sizing';

export { rounded } from './rounded';
export type { RoundedToken } from './rounded';

export { elevation } from './elevation';
export type { ElevationToken } from './elevation';

export { duration, easings, spring, animationSpec } from './animation';
