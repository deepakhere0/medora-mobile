import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile } from '@/features/patient/api/patient.api';
import type { PatientProfile } from '@/features/patient/types/patient.types';

export const patientProfileKeys = {
  all: ['patient', 'profile'] as const,
};

export function usePatientProfile() {
  return useQuery({
    queryKey: patientProfileKeys.all,
    queryFn: getProfile,
    select: (response) => response.data,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<PatientProfile>) => updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientProfileKeys.all });
    },
  });
}
