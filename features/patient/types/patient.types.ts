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
  full_name: string;
  specialty: string;
  avatar_url?: string;
  rating: number;
  experience_years: number;
  consultation_fee: number;
  available_slots: string[];
  hospital: string;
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
  full_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  allergies?: string[];
  emergency_contact?: string;
  avatar_url?: string;
};
