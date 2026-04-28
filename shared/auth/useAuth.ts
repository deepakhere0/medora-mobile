import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import {
  saveAccessToken,
  getAccessToken,
  saveUserData,
  getUserData,
  clearAllStorage,
} from './token-storage';
import { isTokenExpired } from './tokenUtils';
import type { AppUser, LoginRequest, UserRole } from '../types/common.types';

interface AuthState {
  user: AppUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: UserRole | null;
  error: string | null;

  initialize: () => Promise<void>;
  loginPatient: (credentials: LoginRequest) => Promise<void>;
  loginDoctor: (credentials: LoginRequest) => Promise<void>;
  registerPatient: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  role: null,
  error: null,

  initialize: async () => {
    try {
      console.log('[Auth] Initializing...');
      const token = await getAccessToken();
      const userDataStr = await getUserData();

      if (token && userDataStr) {
        // Treat an expired stored token the same as having no session.
        if (isTokenExpired(token)) {
          console.log('[Auth] Stored token is expired — clearing session');
          await clearAllStorage();
          set({ isLoading: false });
          return;
        }
        const userData = JSON.parse(userDataStr) as AppUser;
        console.log('[Auth] Found stored session:', userData.role, userData.email);
        set({ user: userData, role: userData.role, isAuthenticated: true, isLoading: false });
      } else {
        console.log('[Auth] No stored session found');
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('[Auth] Initialize error:', error);
      await clearAllStorage();
      set({ isLoading: false });
    }
  },

  loginPatient: async (credentials: LoginRequest) => {
    try {
      set({ isLoading: true, error: null });
      console.log('[Auth] Patient login attempt:', credentials.email);

      const response = await authApi.patientLogin(credentials);
      console.log('[Auth] Patient login response:', JSON.stringify(response));

      await saveAccessToken(response.access_token);

      const user: AppUser = { ...response.patient, role: 'patient' as const };
      await saveUserData(JSON.stringify(user));

      console.log('[Auth] Patient login success:', user.email, user.role);
      set({ user, role: 'patient', isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      let message = 'Login failed';
      if (typeof detail === 'string') {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail.map((d: any) => d.msg).join(', ');
      } else if (error.message) {
        message = error.message;
      }
      console.error('[Auth] Patient login error:', message);
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  loginDoctor: async (credentials: LoginRequest) => {
    try {
      set({ isLoading: true, error: null });
      console.log('[Auth] Doctor login attempt:', credentials.email);

      const response = await authApi.doctorLogin(credentials);
      console.log('[Auth] Doctor login response:', JSON.stringify(response));

      await saveAccessToken(response.access_token);

      const d = response.doctor as any;
      const user: AppUser = {
        id: d.id ?? d.doctor_id ?? d.user_id,
        name: d.name,
        email: d.email,
        phone: d.phone,
        specialty: d.specialty ?? d.specialization,
        role: 'doctor' as const,
      };
      await saveUserData(JSON.stringify(user));

      console.log('[Auth] Doctor login success:', user.email, user.role);
      set({ user, role: 'doctor', isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      let message = 'Login failed';
      if (typeof detail === 'string') {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail.map((d: any) => d.msg).join(', ');
      } else if (error.message) {
        message = error.message;
      }
      console.error('[Auth] Doctor login error:', message);
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  registerPatient: async (data: any) => {
    try {
      set({ isLoading: true, error: null });

      const response = await authApi.patientRegister(data);

      if (response.access_token) {
        await saveAccessToken(response.access_token);

        const user: AppUser = {
          id: response.id,
          name: response.name,
          email: response.email,
          phone: response.phone,
          patient_code: response.patient_code,
          role: 'patient' as const,
        };

        await saveUserData(JSON.stringify(user));
        set({ user, role: 'patient', isAuthenticated: true, isLoading: false });
      }
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Registration failed';
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  logout: async () => {
    console.log('[Auth] Logging out');
    await clearAllStorage();
    set({ user: null, role: null, isAuthenticated: false, error: null, isLoading: false });
  },

  clearError: () => set({ error: null }),
}));
