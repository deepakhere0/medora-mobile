import type { ViewStyle } from 'react-native';

type ShadowStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'
>;

// Explicit interface so both light and dark themes can be assigned without casts
export type ThemeColors = {
  // Backgrounds
  background: string;
  backgroundSecondary: string;
  backgroundTertiary: string;
  // Surfaces
  surface: string;
  surfaceHover: string;
  surfacePressed: string;
  // Brand
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  // Role accents
  patient: string;
  patientLight: string;
  doctor: string;
  doctorLight: string;
  // Semantic
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;
  info: string;
  infoLight: string;
  // Text
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  textLink: string;
  // Border
  border: string;
  borderLight: string;
  borderFocus: string;
  // Overlay
  overlay: string;
  // Shadows
  shadowSm: ShadowStyle;
  shadowMd: ShadowStyle;
  shadowLg: ShadowStyle;
};

export const LightTheme: ThemeColors = {
  // Backgrounds
  background: '#FFFFFF',
  backgroundSecondary: '#F8FAFC',
  backgroundTertiary: '#F1F5F9',

  // Surfaces
  surface: '#FFFFFF',
  surfaceHover: '#F8FAFC',
  surfacePressed: '#F1F5F9',

  // Brand
  primary: '#0066FF',
  primaryLight: '#EBF3FF',
  primaryDark: '#0052CC',
  secondary: '#00C48C',

  // Role accents
  patient: '#0066FF',
  patientLight: '#EBF3FF',
  doctor: '#7C3AED',
  doctorLight: '#F3EEFF',

  // Semantic
  success: '#00C48C',
  successLight: '#E6FAF3',
  warning: '#FFB020',
  warningLight: '#FFF8EB',
  error: '#FF4D4F',
  errorLight: '#FFF1F0',
  info: '#0066FF',
  infoLight: '#EBF3FF',

  // Text
  text: '#0F172A',
  textSecondary: '#64748B',
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',
  textLink: '#0066FF',

  // Border
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  borderFocus: '#0066FF',

  // Overlay
  overlay: 'rgba(15, 23, 42, 0.4)',

  // Shadows
  shadowSm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  shadowMd: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  shadowLg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const DarkTheme: ThemeColors = {
  background: '#0B1120',
  backgroundSecondary: '#131C2E',
  backgroundTertiary: '#1A2540',
  surface: '#162032',
  surfaceHover: '#1A2540',
  surfacePressed: '#1E2D4A',
  primary: '#3B8BFF',
  primaryLight: '#1A2540',
  primaryDark: '#2B7AFF',
  secondary: '#00D9A0',
  patient: '#3B8BFF',
  patientLight: '#1A2540',
  doctor: '#9B6DFF',
  doctorLight: '#1E1A40',
  success: '#00D9A0',
  successLight: '#0B2A22',
  warning: '#FFC240',
  warningLight: '#2A2010',
  error: '#FF6B6B',
  errorLight: '#2A1010',
  info: '#3B8BFF',
  infoLight: '#1A2540',
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textTertiary: '#64748B',
  textInverse: '#0F172A',
  textLink: '#3B8BFF',
  border: '#1E2D4A',
  borderLight: '#162032',
  borderFocus: '#3B8BFF',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadowSm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 1,
  },
  shadowMd: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  shadowLg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 6,
  },
};

// Legacy flat Colors export — maps to LightTheme so existing screens compile unchanged
export const Colors: ThemeColors = LightTheme;
