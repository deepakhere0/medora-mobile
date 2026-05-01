export type UserRole = 'patient' | 'doctor';

export interface PatientUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  patient_code: string;
  date_of_birth?: string;
  avatar_url?: string;
}

export interface DoctorUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialty?: string;
  avatar_url?: string;
}

export type AppUser =
  | (PatientUser & { role: 'patient' })
  | (DoctorUser & { role: 'doctor' });

export interface PatientLoginResponse {
  access_token: string;
  token_type: string;
  patient: PatientUser;
}

export interface DoctorLoginResponse {
  access_token: string;
  token_type: string;
  doctor: DoctorUser;
}

export interface PatientRegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  date_of_birth: string;
}

export interface DoctorRegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  specialty: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
