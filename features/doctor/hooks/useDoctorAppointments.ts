import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
} from '@/features/doctor/api/doctor.api';
import type { UpdateAppointmentStatusRequest } from '@/features/doctor/types/doctor.types';

export const doctorAppointmentKeys = {
  all: ['doctor', 'appointments'] as const,
  filtered: (status?: string, date?: string) =>
    ['doctor', 'appointments', status, date] as const,
  detail: (id: string) => ['doctor', 'appointment', id] as const,
};

export function useDoctorAppointments(status?: string, date?: string) {
  return useQuery({
    queryKey: doctorAppointmentKeys.filtered(status, date),
    queryFn: () => getAppointments(status, date),
    select: (response) => response.data,
  });
}

export function useDoctorAppointment(id: string) {
  return useQuery({
    queryKey: doctorAppointmentKeys.detail(id),
    queryFn: () => getAppointmentById(id),
    select: (response) => response.data,
    enabled: !!id,
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAppointmentStatusRequest;
    }) => updateAppointmentStatus(id, payload),
    onSuccess: (response, { id }) => {
      // Invalidate the list so all filtered views refresh
      queryClient.invalidateQueries({ queryKey: doctorAppointmentKeys.all });
      // Also update the detail cache immediately with the returned data
      queryClient.setQueryData(
        doctorAppointmentKeys.detail(id),
        response
      );
    },
  });
}
