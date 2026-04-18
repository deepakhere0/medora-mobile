import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAppointments,
  updateAppointmentStatus,
} from '@/features/doctor/api/doctor.api';

export const doctorAppointmentKeys = {
  all: ['doctor', 'appointments'] as const,
  filtered: (status?: string, date?: string) =>
    ['doctor', 'appointments', status, date] as const,
};

export function useDoctorAppointments(status?: string, date?: string) {
  return useQuery({
    queryKey: doctorAppointmentKeys.filtered(status, date),
    queryFn: () => getAppointments(status, date),
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, status }: { appointmentId: string; status: string }) =>
      updateAppointmentStatus(appointmentId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: doctorAppointmentKeys.all });
    },
    onError: (error: any) => {
      console.error('[Doctor] Status update error:', error?.response?.data ?? error?.message);
    },
  });
}
