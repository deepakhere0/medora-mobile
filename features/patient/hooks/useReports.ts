import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadReport, listReports, getReport } from '@/features/patient/api/reports.api';

export const reportKeys = {
  all: ['patient', 'reports'] as const,
  // reportType matches the backend query param name (report_type)
  filtered: (reportType?: string) => ['patient', 'reports', reportType] as const,
  detail: (id: string) => ['patient', 'reports', 'detail', id] as const,
};

export function useReports(reportType?: string) {
  return useQuery({
    queryKey: reportKeys.filtered(reportType),
    queryFn: () => listReports(reportType),
  });
}

export function useUploadReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => uploadReport(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.all });
    },
  });
}

// Polls every 5 s while AI analysis is in progress for image uploads
export function useReport(id: string) {
  return useQuery({
    queryKey: reportKeys.detail(id),
    queryFn: () => getReport(id),
    refetchInterval: (query) => {
      const status = query.state.data?.ai_analysis_status;
      return status === 'pending' ? 5000 : false;
    },
  });
}
