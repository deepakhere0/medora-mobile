import axios from 'axios';
import { router } from 'expo-router';
import { API_URL } from '../constants/config';
import { getAccessToken, getUserData, clearAllStorage } from '../auth/token-storage';
import { isTokenExpired } from '../auth/tokenUtils';

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor ────────────────────────────────────────────────────────

apiClient.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();

    if (token) {
      if (isTokenExpired(token)) {
        const role = await _getStoredRole();
        await clearAllStorage();
        _navigateToLogin(role);
        return Promise.reject(new Error('Session expired. Please login again.'));
      }
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ───────────────────────────────────────────────────────

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;

    if (status === 401) {
      // Capture role before clearing storage — once cleared getUserData returns null.
      const role = await _getStoredRole();
      await clearAllStorage();
      _navigateToLogin(role);
      error.userMessage = 'Session expired. Please login again.';
    } else if (status === 403) {
      error.userMessage = 'You are not allowed to perform this action.';
    } else if (status === 413) {
      error.userMessage = 'File is too large. Maximum allowed size is 5 MB.';
    } else if (status === 415) {
      error.userMessage = 'Only PDF, JPG, and PNG files are accepted.';
    } else if (status >= 500) {
      error.userMessage = 'Something went wrong. Please try again later.';
    } else {
      const detail = error.response?.data?.detail;
      if (typeof detail === 'string') {
        error.userMessage = detail;
      } else if (Array.isArray(detail)) {
        error.userMessage = (detail as any[]).map((d) => d.msg).join(', ');
      } else {
        error.userMessage = error.message || 'An unexpected error occurred.';
      }
    }

    return Promise.reject(error);
  }
);

// ── Helpers ────────────────────────────────────────────────────────────────────

async function _getStoredRole(): Promise<string | null> {
  try {
    const raw = await getUserData();
    if (!raw) return null;
    const userData = JSON.parse(raw);
    return userData?.role ?? null;
  } catch {
    return null;
  }
}

function _navigateToLogin(role: string | null) {
  try {
    if (role === 'patient' || role === 'doctor') {
      // Pass role so the login screen can pre-select the correct tab.
      router.replace({ pathname: '/(auth)/login', params: { role } } as any);
    } else {
      // Unknown role — send to the role-select screen.
      router.replace('/(auth)/role-select');
    }
  } catch {
    // Navigation may not be ready during early boot; the auth store will
    // handle the redirect once it initializes with an empty token.
  }
}

/**
 * Extracts the user-facing message from an Axios error thrown by apiClient.
 */
export function getErrorMessage(error: any): string {
  return error?.userMessage || error?.message || 'An unexpected error occurred.';
}
