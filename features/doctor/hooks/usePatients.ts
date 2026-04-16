import { useQuery } from '@tanstack/react-query';
import { getPatients, getPatientById } from '@/features/doctor/api/doctor.api';

export const patientKeys = {
  all: ['doctor', 'patients'] as const,
  detail: (id: string) => ['doctor', 'patient', id] as const,
};

export function usePatients() {
  return useQuery({
    queryKey: patientKeys.all,
    queryFn: getPatients,
    select: (response) => response.data,
  });
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: patientKeys.detail(id),
    queryFn: () => getPatientById(id),
    select: (response) => response.data,
    enabled: !!id,
  });
}
