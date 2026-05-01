import { apiClient } from '@/shared/api/client';
import type {
  DoctorAppointment,
  DoctorProfile,
  DoctorStats,
  PatientInfo,
  ScheduleSlot,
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
// Backend returns: { appointments: [{ appointment_date, start_time, end_time, type: 'in_clinic', ... }] }
// Frontend DoctorAppointment expects:   { date, time_slot, type: 'in_person' | 'video_call', ... }
export async function getAppointments(status?: string, date?: string): Promise<DoctorAppointment[]> {
  const params: Record<string, string> = {};
  // Backend filter params for doctor dashboard endpoint
  if (status && status !== 'all') {
    params.status = status;
  } else if (date) {
    // When filtering by a specific date, request ALL statuses so past confirmed
    // appointments (e.g., yesterday's schedule) are returned. The frontend
    // applies SCHEDULE_ACTIVE_STATUSES client-side.
    params.status = 'all';
  }
  if (date) {
    // Backend uses date_from / date_to for range filtering
    params.date_from = date;
    params.date_to = date;
  }
  const { data } = await apiClient.get('/doctor/appointments', {
    params: Object.keys(params).length ? params : undefined,
  });
  console.log('[Doctor Dashboard] Appointments raw:', JSON.stringify(data));
  const raw = extractArray<any>(data, 'appointments');
  // Normalize backend fields → DoctorAppointment shape
  return raw.map((a: any): DoctorAppointment => ({
    id:              String(a.id),
    patient_id:      String(a.patient_id ?? ''),
    patient_name:    a.patient_name ?? 'Unknown',
    patient_avatar:  a.patient_avatar ?? undefined,
    // Map appointment_date → date, start_time → time_slot
    date:            a.date ?? a.appointment_date ?? '',
    time_slot:       a.time_slot ?? a.start_time ?? '',
    // Map backend 'in_clinic' → 'in_person'
    type:            (a.type === 'in_clinic' || a.type === 'in_person') ? 'in_person' : 'video_call',
    status:          a.status as DoctorAppointment['status'],
    notes:           a.notes,
    patient_symptoms: a.patient_symptoms,
    created_at:      a.created_at ?? '',
    consultation_started_at: a.consultation_started_at,
    consultation_ended_at: a.consultation_ended_at,
    // Also keep raw appointment_date for ScheduleScreen filtering
    appointment_date: a.appointment_date ?? a.date ?? '',
  } as DoctorAppointment & { appointment_date: string }));
}

// PATCH /appointments/:id/confirm | /reject | /complete
// The generic /status endpoint is org_admin only. Doctors must use action endpoints.
//
// The backend returns AppointmentRead which differs from DoctorAppointment:
//   appointment_type: 'walk_in' | 'scheduled'  →  we map to 'in_person' | 'video_call'
//   start_time  →  time_slot
//   appointment_date stays as-is
//   patient_name is NOT in AppointmentRead (it's a pure appointment record)
// We normalize here so the mutation cache merge is type-safe.
export async function updateAppointmentStatus(
  appointmentId: string,
  status: string
): Promise<DoctorAppointment> {
  console.log('[Doctor] Updating appointment', appointmentId, '→', status);

  let endpoint: string;
  let body: Record<string, string> | undefined;

  switch (status) {
    case 'confirmed':
      endpoint = `/appointments/${appointmentId}/confirm`;
      body = undefined;
      break;
    case 'cancelled':
      endpoint = `/appointments/${appointmentId}/reject`;
      body = { reason: 'Cancelled by doctor' };
      break;
    case 'completed':
      endpoint = `/appointments/${appointmentId}/complete`;
      body = undefined;
      break;
    case 'in_progress':
      endpoint = `/appointments/${appointmentId}/start`;
      body = undefined;
      break;
    default:
      // Fallback: try the generic status endpoint (org_admin only, may 403)
      endpoint = `/appointments/${appointmentId}/status`;
      body = { status };
  }

  const { data } = body !== undefined
    ? await apiClient.patch(endpoint, body)
    : await apiClient.patch(endpoint);

  console.log('[Doctor] Status update response:', JSON.stringify(data));

  // Normalize backend AppointmentRead → DoctorAppointment
  // (backend returns appointment_date, start_time, appointment_type — not the joined patient fields)
  const raw = data?.data ?? data;  // unwrap if wrapped in { data: ... }
  return {
    id:               String(raw.id ?? appointmentId),
    patient_id:       String(raw.patient_id ?? ''),
    // patient_name is not in AppointmentRead — preserve from cache via onSuccess merge
    patient_name:     raw.patient_name ?? 'Unknown',
    patient_avatar:   raw.patient_avatar ?? undefined,
    date:             raw.appointment_date ?? raw.date ?? '',
    time_slot:        raw.start_time ?? raw.time_slot ?? '',
    appointment_date: raw.appointment_date ?? raw.date ?? '',
    // appointment_type from backend: 'walk_in' | 'scheduled'  →  normalize to frontend enum
    type:             (raw.type === 'video_call' || raw.appointment_type === 'video')
                        ? 'video_call'
                        : 'in_person',
    status:           (raw.status ?? status) as DoctorAppointment['status'],
    notes:            raw.notes,
    patient_symptoms: raw.patient_symptoms,
    created_at:       raw.created_at ?? '',
    consultation_started_at: raw.consultation_started_at,
    consultation_ended_at:   raw.consultation_ended_at,
  } as DoctorAppointment & { appointment_date: string };
}


// GET /doctor/patients
export async function getPatients(): Promise<PatientInfo[]> {
  const { data } = await apiClient.get('/doctor/patients');
  return extractArray<PatientInfo>(data, 'patients');
}

// GET /doctor/patients/:id
export async function getPatientById(id: string): Promise<PatientInfo> {
  const { data } = await apiClient.get(`/doctor/patients/${id}`);
  const item = extractItem<any>(data);
  return {
    id: item.patient_id,
    name: item.patient_name,
    email: item.email || '',
    phone: item.patient_phone,
    date_of_birth: item.date_of_birth,
    gender: item.gender,
    blood_group: item.blood_group,
    allergies: typeof item.allergies === 'string' ? item.allergies.split(',') : item.allergies,
    avatar_url: item.avatar_url,
    last_visit_date: item.last_visit_date,
    total_visits: item.total_visits,
    reports: item.reports,
    appointments: item.appointments?.map((a: any) => ({
      ...a,
      date: a.appointment_date,
      time_slot: `${a.start_time} - ${a.end_time}`,
    })),
  };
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

// POST /doctor/notes — create or update note
export interface ConsultationNote {
  id: string;
  doctor_id: string;
  patient_id: string;
  content: string;
  version: number;
  created_at: string;
  updated_at: string;
}

export async function upsertConsultationNote(
  patientId: string,
  content: string,
  version?: number,
): Promise<ConsultationNote> {
  const { data } = await apiClient.post('/doctor/notes', {
    patient_id: patientId,
    content,
    client_updated_at: new Date().toISOString(),
    version,
  });
  return extractItem<ConsultationNote>(data);
}

// GET /doctor/notes/:patient_id
export async function getConsultationNote(
  patientId: string,
): Promise<ConsultationNote | null> {
  try {
    const { data } = await apiClient.get(`/doctor/notes/${patientId}`);
    if (!data) return null;
    return extractItem<ConsultationNote>(data);
  } catch (err: any) {
    if (err?.response?.status === 404) return null;
    throw err;
  }
}
