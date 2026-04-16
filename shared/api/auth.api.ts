import { apiClient } from './client';
import type {
  LoginRequest,
  PatientLoginResponse,
  DoctorLoginResponse,
  PatientRegisterRequest,
} from '../types/common.types';

export const authApi = {
  patientLogin: async (credentials: LoginRequest): Promise<PatientLoginResponse> => {
    const response = await apiClient.post<PatientLoginResponse>('/auth/patient/login', {
      identifier: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  patientRegister: async (data: PatientRegisterRequest): Promise<any> => {
    const response = await apiClient.post('/auth/patient/register', data);
    return response.data;
  },

  doctorLogin: async (credentials: LoginRequest): Promise<DoctorLoginResponse> => {
    const response = await apiClient.post<DoctorLoginResponse>('/doctor/login', {
      identifier: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  getPatientMe: async () => {
    const response = await apiClient.get('/auth/patient/me');
    return response.data;
  },

  getDoctorMe: async () => {
    const response = await apiClient.get('/doctor/me');
    return response.data;
  },
};
