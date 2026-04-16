import { useQuery } from '@tanstack/react-query';
import { getStats } from '@/features/doctor/api/doctor.api';

export const doctorStatsKeys = {
  all: ['doctor', 'stats'] as const,
};

export function useDoctorStats() {
  return useQuery({
    queryKey: doctorStatsKeys.all,
    queryFn: getStats,
    select: (response) => response.data,
    refetchInterval: 30_000,
  });
}
