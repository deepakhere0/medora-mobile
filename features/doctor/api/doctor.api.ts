import { apiClient } from '@/shared/api/client';
import type { ApiResponse } from '@/shared/types/common.types';
import type {
  DoctorAppointment,
  DoctorProfile,
  DoctorStats,
  PatientInfo,
  ScheduleSlot,
  UpdateAppointmentStatusRequest,
} from '@/features/doctor/types/doctor.types';

export async function getAppointments(
  status?: string,
  date?: string
): Promise<ApiResponse<DoctorAppointment[]>> {
  const params: Record<string, string> = {};
  if (status) params.status = status;
  if (date) params.date = date;
  const { data } = await apiClient.get<ApiResponse<DoctorAppointment[]>>(
    '/doctor/appointments',
    { params: Object.keys(params).length ? params : undefined }
  );
  return data;
}

export async function getAppointmentById(
  id: string
): Promise<ApiResponse<DoctorAppointment>> {
  const { data } = await apiClient.get<ApiResponse<DoctorAppointment>>(
    `/doctor/appointments/${id}`
  );
  return data;
}

export async function updateAppointmentStatus(
  id: string,
  payload: UpdateAppointmentStatusRequest
): Promise<ApiResponse<DoctorAppointment>> {
  const { data } = await apiClient.patch<ApiResponse<DoctorAppointment>>(
    `/doctor/appointments/${id}/status`,
    payload
  );
  return data;
}

export async function getPatients(): Promise<ApiResponse<PatientInfo[]>> {
  const { data } = await apiClient.get<ApiResponse<PatientInfo[]>>(
    '/doctor/patients'
  );
  return data;
}

export async function getPatientById(
  id: string
): Promise<ApiResponse<PatientInfo>> {
  const { data } = await apiClient.get<ApiResponse<PatientInfo>>(
    `/doctor/patients/${id}`
  );
  return data;
}

export async function getSchedule(
  startDate: string,
  endDate: string
): Promise<ApiResponse<ScheduleSlot[]>> {
  const { data } = await apiClient.get<ApiResponse<ScheduleSlot[]>>(
    '/doctor/schedule',
    { params: { start_date: startDate, end_date: endDate } }
  );
  return data;
}

export async function updateSchedule(
  slots: Partial<ScheduleSlot>[]
): Promise<ApiResponse<ScheduleSlot[]>> {
  const { data } = await apiClient.put<ApiResponse<ScheduleSlot[]>>(
    '/doctor/schedule',
    { slots }
  );
  return data;
}

export async function getStats(): Promise<ApiResponse<DoctorStats>> {
  const { data } = await apiClient.get<ApiResponse<DoctorStats>>(
    '/doctor/stats'
  );
  return data;
}

export async function getProfile(): Promise<ApiResponse<DoctorProfile>> {
  const { data } = await apiClient.get<ApiResponse<DoctorProfile>>(
    '/doctor/profile'
  );
  return data;
}

export async function updateProfile(
  payload: Partial<DoctorProfile>
): Promise<ApiResponse<DoctorProfile>> {
  const { data } = await apiClient.patch<ApiResponse<DoctorProfile>>(
    '/doctor/profile',
    payload
  );
  return data;
}
