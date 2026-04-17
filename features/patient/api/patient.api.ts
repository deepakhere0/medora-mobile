import { apiClient } from '@/shared/api/client';
import type {
  Appointment,
  BookAppointmentRequest,
  DoctorListing,
  HealthRecord,
  PatientProfile,
} from '@/features/patient/types/patient.types';

// Normalise both raw array and wrapped { data: [...] } / { appointments: [...] } responses
function extractArray<T>(response: any, key?: string): T[] {
  if (Array.isArray(response)) return response;
  if (key && Array.isArray(response?.[key])) return response[key];
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

function extractItem<T>(response: any): T {
  if (response?.data !== undefined) return response.data;
  return response;
}

export async function getAppointments(status?: string): Promise<Appointment[]> {
  const params = status ? { status } : undefined;
  const { data } = await apiClient.get('/patient/appointments', { params });
  return extractArray<Appointment>(data, 'appointments');
}

export async function getAppointmentById(id: string): Promise<Appointment> {
  const { data } = await apiClient.get(`/patient/appointments/${id}`);
  return extractItem<Appointment>(data);
}

export async function bookAppointment(payload: BookAppointmentRequest): Promise<Appointment> {
  const { data } = await apiClient.post('/patient/appointments', payload);
  return extractItem<Appointment>(data);
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  const { data } = await apiClient.patch(`/patient/appointments/${id}/cancel`);
  return extractItem<Appointment>(data);
}

export async function getHealthRecords(type?: string): Promise<HealthRecord[]> {
  const params = type ? { type } : undefined;
  const { data } = await apiClient.get('/patient/reports', { params });
  return extractArray<HealthRecord>(data, 'reports');
}

export async function getDoctors(specialty?: string, search?: string): Promise<DoctorListing[]> {
  const params: Record<string, string> = {};
  if (specialty) params.specialty = specialty;
  if (search) params.search = search;
  const { data } = await apiClient.get('/doctors/search', {
    params: Object.keys(params).length ? params : undefined,
  });
  return extractArray<DoctorListing>(data, 'doctors');
}

export async function getDoctorById(id: string): Promise<DoctorListing> {
  const { data } = await apiClient.get(`/doctors/${id}/public-profile`);
  return extractItem<DoctorListing>(data);
}

export async function getDoctorReviews(doctorId: string): Promise<any[]> {
  const { data } = await apiClient.get(`/doctors/${doctorId}/reviews`);
  return extractArray<any>(data, 'reviews');
}

export async function getProfile(): Promise<PatientProfile> {
  const { data } = await apiClient.get('/patient/profile');
  return extractItem<PatientProfile>(data);
}

export async function updateProfile(payload: Partial<PatientProfile>): Promise<PatientProfile> {
  const { data } = await apiClient.patch('/patient/profile', payload);
  return extractItem<PatientProfile>(data);
}
