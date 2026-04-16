import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSchedule, updateSchedule } from '@/features/doctor/api/doctor.api';
import type { ScheduleSlot } from '@/features/doctor/types/doctor.types';

export const scheduleKeys = {
  all: ['doctor', 'schedule'] as const,
  range: (startDate: string, endDate: string) =>
    ['doctor', 'schedule', startDate, endDate] as const,
};

export function useDoctorSchedule(startDate: string, endDate: string) {
  return useQuery({
    queryKey: scheduleKeys.range(startDate, endDate),
    queryFn: () => getSchedule(startDate, endDate),
    select: (response) => response.data,
    enabled: !!startDate && !!endDate,
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slots: Partial<ScheduleSlot>[]) => updateSchedule(slots),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.all });
    },
  });
}
