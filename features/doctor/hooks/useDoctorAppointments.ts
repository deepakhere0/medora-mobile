import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAppointments,
  updateAppointmentStatus,
} from '@/features/doctor/api/doctor.api';
import type { DoctorAppointment } from '@/features/doctor/types/doctor.types';
import { logError, logWarn } from '@/features/doctor/utils/logger';

const ALLOWED_STATUSES = new Set(['pending', 'confirmed', 'in_progress', 'completed', 'rejected', 'cancelled']);

// ─── Query key factory ────────────────────────────────────────────────────────
// Centralised so every invalidation hits the same cache partition.

export const doctorAppointmentKeys = {
  /** Invalidate ALL doctor appointment queries at once */
  all: ['doctor', 'appointments'] as const,
  filtered: (status?: string, date?: string) =>
    ['doctor', 'appointments', status ?? null, date ?? null] as const,
  single: (id: string) => ['doctor', 'appointment', id] as const,
};

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useDoctorAppointments(status?: string, date?: string) {
  return useQuery({
    queryKey: doctorAppointmentKeys.filtered(status, date),
    queryFn: () => getAppointments(status, date),
    staleTime: 30_000,
    // Retry once on failure — avoids hammering the server while still recovering
    // from transient network blips.
    retry: 1,
  });
}

/**
 * Fetch a single appointment by id.
 * Searches the full list so we don't need a dedicated endpoint.
 */
export function useDoctorAppointment(id: string) {
  return useQuery({
    queryKey: doctorAppointmentKeys.single(id),
    queryFn: async () => {
      const list = await getAppointments();
      const found = list.find((a) => a.id === id);
      if (!found) throw new Error(`Appointment ${id} not found`);
      return found;
    },
    enabled: !!id,
    staleTime: 30_000,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ appointmentId, status }: { appointmentId: string; status: string }) =>
      updateAppointmentStatus(appointmentId, status),

    /**
     * Optimistic update: immediately patch the status in every cached query
     * that belongs to the doctor appointments family, then snapshot for rollback.
     *
     * This runs BEFORE the API call, so the UI responds instantly (no spinner).
     */
    onMutate: async ({ appointmentId, status }) => {
      // Cancel any in-flight refetches so they don't overwrite our optimistic patch
      await queryClient.cancelQueries({ queryKey: doctorAppointmentKeys.all });

      // Snapshot all matching cache entries for rollback on error
      const previousData = queryClient.getQueriesData<DoctorAppointment[]>({
        queryKey: doctorAppointmentKeys.all,
      });

      // Apply optimistic patch to every cached list
      queryClient.setQueriesData<DoctorAppointment[]>(
        { queryKey: doctorAppointmentKeys.all },
        (old) =>
          old?.map((appt) =>
            appt.id === appointmentId
              ? { ...appt, status: status as DoctorAppointment['status'] }
              : appt
          ) ?? []
      );

      return { previousData };
    },

    /**
     * onSuccess: called ONLY when the API returns a 2xx response.
     * The updated appointment is already in the optimistic cache.
     * We merge the authoritative backend response to keep the cache consistent.
     */
    onSuccess: (updatedAppt: DoctorAppointment, { appointmentId }) => {
      // STATUS NORMALIZATION GUARD
      const normStatus = updatedAppt?.status?.toLowerCase?.().trim() as DoctorAppointment['status'];

      // RESPONSE VALIDATION LAYER & BACKEND RESPONSE FALLBACK
      if (!updatedAppt || !updatedAppt.id || !normStatus || !ALLOWED_STATUSES.has(normStatus)) {
        logWarn('useUpdateAppointmentStatus', 'Invalid response or status from backend, triggering fallback refetch', updatedAppt);
        // Do not update cache with corrupt data; force a fresh sync from server instead
        queryClient.invalidateQueries({ queryKey: doctorAppointmentKeys.all });
        return;
      }

      updatedAppt.status = normStatus;
      console.log('[Doctor] Status update succeeded for', appointmentId, ':', normStatus);

      // Merge authoritative data from the backend into every cached list.
      // This ensures fields like confirmed_at, updated_at etc. are accurate.
      queryClient.setQueriesData<DoctorAppointment[]>(
        { queryKey: doctorAppointmentKeys.all },
        (old) =>
          old?.map((appt) =>
            appt.id === appointmentId ? { ...appt, ...updatedAppt } : appt
          ) ?? []
      );
    },

    /**
     * onError: only fires when the request ACTUALLY fails (status >= 400).
     * Roll back the optimistic patch and restore the previous snapshot.
     */
    onError: (error: any, _vars, context) => {
      logError('useUpdateAppointmentStatus', error, _vars);

      // Roll back every cached list to its pre-mutation snapshot
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }

      // NETWORK FAILURE RECOVERY: If it failed but wasn't a confirmed server error (>= 400),
      // there could be state desync (e.g. timeout but server actually succeeded).
      // Trigger a silent refetch to guarantee consistency.
      if (!error?.response?.status || error.response.status < 400) {
        queryClient.invalidateQueries({ queryKey: doctorAppointmentKeys.all });
      }
    },

    /**
     * onSettled: always runs after success OR error.
     * Refetch to get authoritative server state and update any counter badges.
     */
    onSettled: () => {
      // Refetch all doctor appointment queries (Dashboard, ScheduleScreen, etc.)
      queryClient.invalidateQueries({ queryKey: doctorAppointmentKeys.all });

      // Invalidate stats so the dashboard counters refresh
      queryClient.invalidateQueries({ queryKey: ['doctor', 'stats'] });
    },
  });
}
