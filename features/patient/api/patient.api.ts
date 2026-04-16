import { apiClient } from '@/shared/api/client';
import type { ApiResponse } from '@/shared/types/common.types';
import type {
  Appointment,
  BookAppointmentRequest,
  DoctorListing,
  HealthRecord,
  PatientProfile,
} from '@/features/patient/types/patient.types';

export async function getAppointments(
  status?: string
): Promise<ApiResponse<Appointment[]>> {
  const params = status ? { status } : undefined;
  const { data } = await apiClient.get<ApiResponse<Appointment[]>>(
    '/patient/appointments',
    { params }
  );
  return data;
}

export async function getAppointmentById(
  id: string
): Promise<ApiResponse<Appointment>> {
  const { data } = await apiClient.get<ApiResponse<Appointment>>(
    `/patient/appointments/${id}`
  );
  return data;
}

export async function bookAppointment(
  payload: BookAppointmentRequest
): Promise<ApiResponse<Appointment>> {
  const { data } = await apiClient.post<ApiResponse<Appointment>>(
    '/patient/appointments',
    payload
  );
  return data;
}

export async function cancelAppointment(
  id: string
): Promise<ApiResponse<Appointment>> {
  const { data } = await apiClient.patch<ApiResponse<Appointment>>(
    `/patient/appointments/${id}/cancel`
  );
  return data;
}

export async function getHealthRecords(
  type?: string
): Promise<ApiResponse<HealthRecord[]>> {
  const params = type ? { type } : undefined;
  const { data } = await apiClient.get<ApiResponse<HealthRecord[]>>(
    '/patient/records',
    { params }
  );
  return data;
}

export async function getDoctors(
  specialty?: string,
  search?: string
): Promise<ApiResponse<DoctorListing[]>> {
  const params: Record<string, string> = {};
  if (specialty) params.specialty = specialty;
  if (search) params.search = search;
  const { data } = await apiClient.get<ApiResponse<DoctorListing[]>>(
    '/patient/doctors',
    { params: Object.keys(params).length ? params : undefined }
  );
  return data;
}

export async function getDoctorById(
  id: string
): Promise<ApiResponse<DoctorListing>> {
  const { data } = await apiClient.get<ApiResponse<DoctorListing>>(
    `/patient/doctors/${id}`
  );
  return data;
}

export async function getProfile(): Promise<ApiResponse<PatientProfile>> {
  const { data } = await apiClient.get<ApiResponse<PatientProfile>>(
    '/patient/profile'
  );
  return data;
}

export async function updateProfile(
  payload: Partial<PatientProfile>
): Promise<ApiResponse<PatientProfile>> {
  const { data } = await apiClient.patch<ApiResponse<PatientProfile>>(
    '/patient/profile',
    payload
  );
  return data;
}
