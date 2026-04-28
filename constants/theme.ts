export const COLORS = {
  background: '#F4F6FB',
  card: '#FFFFFF',
  blue: '#2A7EFF',
  purple: '#7C5CFC',
  textDark: '#0F1828',
  textMid: '#5B6B8A',
  textMuted: '#8E99B0',
  textXLight: '#B0BAD0',
  success: '#34C759',
  warning: '#FF9F0A',
  danger: '#FF6B6B',
  teal: '#5AC8FA',
} as const;

export const GRADIENTS = {
  primary: ['#2A7EFF', '#7C5CFC'] as const,
} as const;

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
  banner: {
    shadowColor: '#2A7EFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 28,
    elevation: 8,
  },
  nav: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 32,
    elevation: 12,
  },
} as const;
