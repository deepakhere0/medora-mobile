import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'medora_access_token';
const USER_DATA_KEY = 'medora_user_data';

// In-memory cache so the interceptor always gets the token even if SecureStore is slow/unavailable
let _tokenCache: string | null = null;

export async function saveAccessToken(token: string): Promise<void> {
  _tokenCache = token;
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
    }
  } catch (error) {
    console.error('[token-storage] Failed to save token:', error);
  }
}

export async function getAccessToken(): Promise<string | null> {
  if (_tokenCache) return _tokenCache;
  try {
    let token: string | null = null;
    if (Platform.OS === 'web') {
      token = localStorage.getItem(ACCESS_TOKEN_KEY);
    } else {
      token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    }
    if (token) _tokenCache = token;
    return token;
  } catch (error) {
    console.error('[token-storage] Failed to get token:', error);
    return null;
  }
}

export async function saveUserData(userData: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(USER_DATA_KEY, userData);
    } else {
      await SecureStore.setItemAsync(USER_DATA_KEY, userData);
    }
  } catch (error) {
    console.error('[token-storage] Failed to save user data:', error);
  }
}

export async function getUserData(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem(USER_DATA_KEY);
    }
    return await SecureStore.getItemAsync(USER_DATA_KEY);
  } catch (error) {
    console.error('[token-storage] Failed to get user data:', error);
    return null;
  }
}

export async function clearAllStorage(): Promise<void> {
  _tokenCache = null;
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(USER_DATA_KEY);
    } else {
      await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_DATA_KEY);
    }
  } catch (error) {
    console.error('[token-storage] Failed to clear storage:', error);
  }
}
