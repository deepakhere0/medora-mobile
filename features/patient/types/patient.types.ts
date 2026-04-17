export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type AppointmentType = 'in_person' | 'video_call';
export type HealthRecordType = 'prescription' | 'lab_report' | 'diagnosis' | 'imaging' | 'other';

export type Appointment = {
  id: string;
  doctor_id: string;
  doctor_name: string;
  doctor_specialty: string;
  doctor_avatar?: string;
  date: string;
  time_slot: string;
  status: AppointmentStatus;
  type: AppointmentType;
  notes?: string;
  created_at: string;
};

export type HealthRecord = {
  id: string;
  title: string;
  type: HealthRecordType;
  doctor_name: string;
  date: string;
  file_url?: string;
  summary?: string;
  created_at: string;
};

export type DoctorListing = {
  id: string;
  name?: string;
  full_name?: string;
  specialty?: string;
  specialization?: string;
  avatar_url?: string;
  photo_url?: string;
  profile_photo?: string;
  rating?: number;
  avg_rating?: number;
  experience_years?: number;
  experience?: number;
  consultation_fee?: number;
  fee?: number;
  available_slots?: string[];
  hospital?: string;
  hospital_name?: string;
  bio?: string;
  is_verified?: boolean;
  [key: string]: any;
};

export type BookAppointmentRequest = {
  doctor_id: string;
  date: string;
  time_slot: string;
  type: AppointmentType;
  notes?: string;
};

export type PatientProfile = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  allergies?: string[];
  emergency_contact?: string;
  avatar_url?: string;
};
