import { apiClient } from '@/shared/api/client';
import type {
  DoctorAppointment,
  DoctorProfile,
  DoctorStats,
  PatientInfo,
  ScheduleSlot,
  UpdateAppointmentStatusRequest,
} from '@/features/doctor/types/doctor.types';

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

// GET /doctor/appointments
export async function getAppointments(status?: string, date?: string): Promise<DoctorAppointment[]> {
  const params: Record<string, string> = {};
  if (status) params.status = status;
  if (date) params.date = date;
  const { data } = await apiClient.get('/doctor/appointments', {
    params: Object.keys(params).length ? params : undefined,
  });
  console.log('[Doctor Dashboard] Appointments raw:', JSON.stringify(data));
  return extractArray<DoctorAppointment>(data, 'appointments');
}

// PATCH /appointments/:id/status
export async function updateAppointmentStatus(
  appointmentId: string,
  status: string
): Promise<DoctorAppointment> {
  console.log('[Doctor] Updating appointment', appointmentId, '→', status);
  const { data } = await apiClient.patch(`/appointments/${appointmentId}/status`, { status });
  console.log('[Doctor] Status update response:', JSON.stringify(data));
  return extractItem<DoctorAppointment>(data);
}

// GET /doctor/patients
export async function getPatients(): Promise<PatientInfo[]> {
  const { data } = await apiClient.get('/doctor/patients');
  return extractArray<PatientInfo>(data, 'patients');
}

// GET /doctor/patients/:id  (not in dashboard router but keeping for detail screen)
export async function getPatientById(id: string): Promise<PatientInfo> {
  const { data } = await apiClient.get(`/doctor/patients/${id}`);
  return extractItem<PatientInfo>(data);
}

// GET /doctor/schedule
export async function getSchedule(startDate: string, endDate: string): Promise<ScheduleSlot[]> {
  const { data } = await apiClient.get('/doctor/schedule', {
    params: { start_date: startDate, end_date: endDate },
  });
  return extractArray<ScheduleSlot>(data, 'slots');
}

// PUT /doctor/schedule
export async function updateSchedule(slots: Partial<ScheduleSlot>[]): Promise<ScheduleSlot[]> {
  const { data } = await apiClient.put('/doctor/schedule', { slots });
  return extractArray<ScheduleSlot>(data, 'slots');
}

// GET /doctor/dashboard  (stats live here)
export async function getStats(): Promise<DoctorStats> {
  const { data } = await apiClient.get('/doctor/dashboard');
  console.log('[Doctor Dashboard] Stats raw:', JSON.stringify(data));
  return extractItem<DoctorStats>(data);
}

// GET /doctor/profile
export async function getProfile(): Promise<DoctorProfile> {
  const { data } = await apiClient.get('/doctor/me');
  return extractItem<DoctorProfile>(data);
}

// PUT /doctor/profile
export async function updateProfile(payload: Partial<DoctorProfile>): Promise<DoctorProfile> {
  const { data } = await apiClient.put('/doctor/profile', payload);
  return extractItem<DoctorProfile>(data);
}
