// Types
export type {
  Appointment,
  AppointmentStatus,
  AppointmentType,
  HealthRecord,
  HealthRecordType,
  DoctorListing,
  BookAppointmentRequest,
  PatientProfile,
} from './types/patient.types';

// API
export {
  getAppointments,
  getAppointmentById,
  bookAppointment,
  cancelAppointment,
  getHealthRecords,
  getDoctors,
  getDoctorById,
  getProfile,
  updateProfile,
} from './api/patient.api';

// Hooks — Appointments
export {
  useAppointments,
  useAppointment,
  useBookAppointment,
  useCancelAppointment,
  appointmentKeys,
} from './hooks/useAppointments';

// Hooks — Health Records
export {
  useHealthRecords,
  healthRecordKeys,
} from './hooks/useHealthRecords';

// Hooks — Doctors
export {
  useDoctors,
  useDoctor,
  doctorKeys,
} from './hooks/useDoctors';

// Hooks — Profile
export {
  usePatientProfile,
  useUpdateProfile,
  patientProfileKeys,
} from './hooks/usePatientProfile';

// AI Chat
export { useAIChat } from './hooks/useAIChat';
export type { ChatMessage, AIResponseData, SymptomCheckResponse, AIUsage } from './types/ai.types';
