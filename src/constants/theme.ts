import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0F172A',
    background: '#F8FAFC',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EAF1FF',
    textSecondary: '#52627A',
    muted: '#64748B',
    border: '#DFE6F0',
    primary: '#2563EB',
    success: '#16A34A',
    button: '#2563EB',
    danger: '#B42318',
    inputBorder: '#8492A6',
  },
  dark: {
    text: '#F8FAFC',
    background: '#0B1220',
    backgroundElement: '#152238',
    backgroundSelected: '#233758',
    textSecondary: '#B9C8DE',
    muted: '#B9C8DE',
    border: '#324566',
    primary: '#93BBFF',
    success: '#55DB98',
    button: '#2563EB',
    danger: '#FDA29B',
    inputBorder: '#8194AF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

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
