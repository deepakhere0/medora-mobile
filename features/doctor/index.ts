// Types
export type {
  PatientInfo,
  DoctorAppointment,
  AppointmentStatus,
  AppointmentType,
  ScheduleSlot,
  DoctorStats,
  DoctorProfile,
  UpdateAppointmentStatusRequest,
} from './types/doctor.types';

// API
export {
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  getPatients,
  getPatientById,
  getSchedule,
  updateSchedule,
  getStats,
  getProfile,
  updateProfile,
} from './api/doctor.api';

// Hooks — Appointments
export {
  useDoctorAppointments,
  useDoctorAppointment,
  useUpdateAppointmentStatus,
  doctorAppointmentKeys,
} from './hooks/useDoctorAppointments';

// Hooks — Patients
export {
  usePatients,
  usePatient,
  patientKeys,
} from './hooks/usePatients';

// Hooks — Schedule
export {
  useDoctorSchedule,
  useUpdateSchedule,
  scheduleKeys,
} from './hooks/useSchedule';

// Hooks — Stats
export {
  useDoctorStats,
  doctorStatsKeys,
} from './hooks/useDoctorStats';

// Hooks — Profile
export {
  useDoctorProfile,
  useUpdateDoctorProfile,
  doctorProfileKeys,
} from './hooks/useDoctorProfile';
