import axios from 'axios';
import { API_URL } from '../constants/config';
import { getAccessToken, clearAllStorage } from '../auth/token-storage';

console.log('[API Client] Base URL:', API_URL);

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Bearer token to every request
apiClient.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url} — token: ${token ? 'present' : 'MISSING'}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// On 401 — clear storage and reject (no refresh token flow)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.log('[API] 401 Unauthorized — clearing storage');
      await clearAllStorage();
    }
    return Promise.reject(error);
  }
);
