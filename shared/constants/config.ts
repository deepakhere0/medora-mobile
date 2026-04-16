export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://web-production-3d0925.up.railway.app/api/v1';

export const APP_NAME = 'Medora';

export const TOKEN_KEYS = {
  access: 'medora_access_token',
  refresh: 'medora_refresh_token',
} as const;
