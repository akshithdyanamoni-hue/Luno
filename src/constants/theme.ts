import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  background: '#111318',
  surface: '#1B1E25',
  surfaceLight: '#252933',
  primary: '#B69A70',
  text: '#F4F1EA',
  muted: '#92949D',
  border: '#30343D',
  success: '#75B798',
  white: '#FFFFFF',
} as const;

export type ThemeColor =
  | keyof typeof Colors
  | 'backgroundElement'
  | 'backgroundSelected'
  | 'textSecondary'
  | 'onPrimary'
  | 'accent';

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Spacing = {
  ...spacing,
  half: spacing.xs / 2,
  one: spacing.xs,
  two: spacing.sm,
  three: spacing.md,
  four: spacing.lg,
  five: spacing.xl,
  six: spacing.xl * 2,
  seven: spacing.xl * 3,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 24,
  full: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 76 }) ?? 0;
export const MaxContentWidth = 640;
