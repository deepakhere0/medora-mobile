export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type AppointmentType = 'in_person' | 'video_call';

export type PatientInfo = {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  allergies?: string[];
  avatar_url?: string;
  last_visit?: string;
};

export type DoctorAppointment = {
  id: string;
  patient_id: string;
  patient_name: string;
  patient_avatar?: string;
  date: string;
  time_slot: string;
  status: AppointmentStatus;
  type: AppointmentType;
  notes?: string;
  patient_symptoms?: string;
  created_at: string;
};

export type ScheduleSlot = {
  id: string;
  date: string;
  time_slot: string;
  is_available: boolean;
  appointment_id?: string;
};

export type DoctorStats = {
  total_patients: number;
  today_appointments: number;
  pending_appointments: number;
  completed_this_week: number;
  rating: number;
  total_reviews: number;
};

export type DoctorProfile = {
  id: string;
  full_name: string;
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
