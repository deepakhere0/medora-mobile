// All statuses that can come from the backend
export type AppointmentStatus =
  | 'pending'
  | 'scheduled'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type AppointmentType = 'in_person' | 'video_call';

export type DoctorPatientReportItem = {
  id: string;
  title?: string;
  upload_type?: string;
  file_url?: string;
  file_type?: string;
  ai_analysis?: string;
  ai_analysis_status?: string;
  is_report_analysis: boolean;
  created_at: string;
};

export type PatientInfo = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  allergies?: string[];
  avatar_url?: string;
  last_visit_date?: string;
  total_visits?: number;
  reports?: DoctorPatientReportItem[];
  appointments?: DoctorAppointment[];
};


export type DoctorAppointment = {
  id: string;
  patient_id: string;
  patient_name: string;
  patient_avatar?: string;
  /** ISO date string (YYYY-MM-DD) — normalized from appointment_date */
  date: string;
  /** HH:MM time string — normalized from start_time */
  time_slot: string;
  /** Raw appointment_date from backend (kept for filtering fallback) */
  appointment_date?: string;
  status: AppointmentStatus;
  type: AppointmentType;
  notes?: string;
  patient_symptoms?: string;
  created_at: string;
  consultation_started_at?: string;
  consultation_ended_at?: string;
};


export type ScheduleSlot = {
  id: string;
  date: string;
  time_slot: string;
  is_available: boolean;
  appointment_id?: string;
};

export type DoctorStats = {
  today_appointments: number;
  today_online_consults?: number;
  this_month_earnings?: number;
  last_month_earnings?: number;
  earnings_comparison_pct?: number;
  rating?: number;
  total_reviews?: number;
  upcoming_appointments?: any[];
  weekly_slots?: any[];
  recent_reviews?: any[];
  // legacy fields — kept for screen compatibility
  total_patients?: number;
  pending_appointments?: number;
  completed_this_week?: number;
};

export type DoctorProfile = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialty: string;
  license_number: string;
  experience_years: number;
  hospital: string;
  consultation_fee: number;
  bio?: string;
  avatar_url?: string;
  available_days: string[];
  slot_duration_minutes: number;
  rating?: number;
  total_reviews?: number;
};

export type UpdateAppointmentStatusRequest = {
  status: 'confirmed' | 'completed' | 'cancelled';
};
