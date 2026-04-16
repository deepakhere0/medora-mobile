import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile } from '@/features/doctor/api/doctor.api';
import type { DoctorProfile } from '@/features/doctor/types/doctor.types';

export const doctorProfileKeys = {
  all: ['doctor', 'profile'] as const,
};

export function useDoctorProfile() {
  return useQuery({
    queryKey: doctorProfileKeys.all,
    queryFn: getProfile,
    select: (response) => response.data,
  });
}

export function useUpdateDoctorProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<DoctorProfile>) => updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: doctorProfileKeys.all });
    },
  });
}
