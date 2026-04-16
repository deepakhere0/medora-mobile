import { useQuery } from '@tanstack/react-query';
import { getDoctors, getDoctorById } from '@/features/patient/api/patient.api';

export const doctorKeys = {
  all: ['patient', 'doctors'] as const,
  filtered: (specialty?: string, search?: string) =>
    ['patient', 'doctors', specialty, search] as const,
  detail: (id: string) => ['patient', 'doctor', id] as const,
};

export function useDoctors(specialty?: string, search?: string) {
  return useQuery({
    queryKey: doctorKeys.filtered(specialty, search),
    queryFn: () => getDoctors(specialty, search),
    select: (response) => response.data,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: doctorKeys.detail(id),
    queryFn: () => getDoctorById(id),
    select: (response) => response.data,
    enabled: !!id,
  });
}
