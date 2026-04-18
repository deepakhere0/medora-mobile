import type { TextStyle } from 'react-native';

export const colors = {
  // Brand
  primary: '#2B7FFF',
  primaryDark: '#1E40AF',
  primaryLight: '#E8F1FF',

  // Text
  textPrimary: '#0F1A2E',
  textSecondary: '#4B5563',
  textTertiary: '#8A93A6',
  textOnPrimary: '#FFFFFF',

  // Surfaces
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F5F7FB',
  surfaceChip: '#EEF2F7',

  // Borders
  border: '#E5E9F0',
  borderLight: '#F0F2F6',

  // Radio
  radioBorder: '#C7D0DE',
  radioSelected: '#2B7FFF',

  // States
  success: '#10B981',
  danger: '#EF4444',

  // Overlays
  modalBackdrop: 'rgba(15,26,46,0.55)',
  sheetShadow: 'rgba(15,26,46,0.12)',
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const typography = {
  h1: { fontSize: 22, fontWeight: '700' as TextStyle['fontWeight'] },
  h2: { fontSize: 18, fontWeight: '700' as TextStyle['fontWeight'] },
  h3: { fontSize: 16, fontWeight: '600' as TextStyle['fontWeight'] },
  body: { fontSize: 14, fontWeight: '400' as TextStyle['fontWeight'] },
  bodyStrong: { fontSize: 14, fontWeight: '600' as TextStyle['fontWeight'] },
  caption: { fontSize: 12, fontWeight: '400' as TextStyle['fontWeight'] },
  button: { fontSize: 15, fontWeight: '600' as TextStyle['fontWeight'] },
} as const;
