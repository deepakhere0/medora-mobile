import { apiClient } from './client';

// ─── Response types ───────────────────────────────────────────────────────────

export interface Appointment {
  id: string;
  patient_id?: string;
  doctor_id?: string;
  appointment_date: string;
  start_time: string;
  end_time?: string;
  status: 'pending' | 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'rejected';
  appointment_type?: string;
  reason?: string;
  note?: string;
  doctor_name?: string;
  patient_name?: string;
  [key: string]: unknown;
}

export interface CountResponse {
  count: number;
}

export interface UnreadCountResponse {
  count: number;
}

// ─── API object ───────────────────────────────────────────────────────────────

export const appointmentsApi = {
  // ── Doctor-side ─────────────────────────────────────────────────────────────

  getPendingAppointments: async (): Promise<Appointment[]> => {
    const response = await apiClient.get<Appointment[]>('/appointments/doctor/pending');
    return response.data;
  },

  getPendingCount: async (): Promise<CountResponse> => {
    const response = await apiClient.get<CountResponse>('/appointments/doctor/pending/count');
    return response.data;
  },

  getTodayAppointments: async (): Promise<Appointment[]> => {
    const response = await apiClient.get<Appointment[]>('/appointments/doctor/today');
    return response.data;
  },

  confirmAppointment: async (id: string): Promise<Appointment> => {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/confirm`);
    return response.data;
  },

  rejectAppointment: async (id: string, reason?: string): Promise<Appointment> => {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/reject`, { reason });
    return response.data;
  },

  completeAppointment: async (id: string): Promise<Appointment> => {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/complete`);
    return response.data;
  },

  startAppointment: async (id: string): Promise<Appointment> => {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/start`);
    return response.data;
  },

  // ── Patient-side ─────────────────────────────────────────────────────────────

  cancelAppointment: async (id: string, reason: string, note?: string): Promise<Appointment> => {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/cancel`, { reason, note });
    return response.data;
  },

  // ── Notifications ─────────────────────────────────────────────────────────────

  getUnreadNotificationCount: async (): Promise<UnreadCountResponse> => {
    const response = await apiClient.get<UnreadCountResponse>('/notifications/unread/count');
    return response.data;
  },
};
