import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAppointments,
  getAppointmentById,
  bookAppointment,
  cancelAppointment,
} from '@/features/patient/api/patient.api';
import type { BookAppointmentRequest } from '@/features/patient/types/patient.types';

export const appointmentKeys = {
  all: ['patient', 'appointments'] as const,
  filtered: (status?: string) =>
    ['patient', 'appointments', status] as const,
  detail: (id: string) => ['patient', 'appointment', id] as const,
};

export function useAppointments(status?: string) {
  return useQuery({
    queryKey: appointmentKeys.filtered(status),
    queryFn: () => getAppointments(status),
    select: (response) => response.data,
  });
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: appointmentKeys.detail(id),
    queryFn: () => getAppointmentById(id),
    select: (response) => response.data,
    enabled: !!id,
  });
}

export function useBookAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BookAppointmentRequest) => bookAppointment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
  });
}
