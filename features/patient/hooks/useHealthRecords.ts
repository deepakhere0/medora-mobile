import { useQuery } from '@tanstack/react-query';
import { getHealthRecords } from '@/features/patient/api/patient.api';

export const healthRecordKeys = {
  all: ['patient', 'records'] as const,
  filtered: (type?: string) => ['patient', 'records', type] as const,
};

export function useHealthRecords(type?: string) {
  return useQuery({
    queryKey: healthRecordKeys.filtered(type),
    queryFn: () => getHealthRecords(type),
    select: (response) => response.data,
  });
}
