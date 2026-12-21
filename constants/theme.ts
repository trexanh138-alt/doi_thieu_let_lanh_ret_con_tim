/**
 * Theme chung của app bán sơn Lớp. (giữ tương thích với template Expo)
 */

import { Platform } from 'react-native';

export const LopPalette = {
  primary: '#1E3F2B',
  accent: '#C8E677',
  background: '#F8F7F2',
  card: '#FFFFFF',
  textPrimary: '#1A1F1C',
  textSecondary: '#6E7570',
  border: '#E6E4DD',
  softGreen: '#EBF2E4',
} as const;

export const Colors = {
  light: {
    text: LopPalette.textPrimary,
    background: LopPalette.background,
    backgroundElement: LopPalette.softGreen,
    backgroundSelected: LopPalette.accent,
    textSecondary: LopPalette.textSecondary,
    primary: LopPalette.primary,
    accent: LopPalette.accent,
    card: LopPalette.card,
    border: LopPalette.border,
  },
  dark: {
    text: '#FFFFFF',
    background: '#121614',
    backgroundElement: '#1E2621',
    backgroundSelected: '#2D4A38',
    textSecondary: '#A8B2AC',
    primary: '#C8E677',
    accent: '#1E3F2B',
    card: '#19201C',
    border: '#2B362F',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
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

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;