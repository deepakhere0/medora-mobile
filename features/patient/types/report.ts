// upload_type values accepted by POST /patient/reports/upload
export type ReportType = 'prescription' | 'lab_test' | 'scan' | 'report' | 'vaccination';
export type AIAnalysisStatus = 'pending' | 'completed' | 'failed' | 'skipped';

// Matches PatientReportBrief returned by GET /api/v1/reports list
export interface Report {
  id: string;
  // Self-upload fields (null for legacy org-admin uploads)
  title: string | null;
  upload_type: ReportType | null;   // the type the patient chose on upload
  doctor_name: string | null;
  file_url: string | null;
  file_type: string | null;         // e.g. "image/jpeg", "application/pdf"
  ai_analysis_status: AIAnalysisStatus | null;
  is_report_analysis: boolean;
  created_at: string;
  // Legacy fields always present
  report_type: string;
  file_name: string;
  file_size_kb: number;
  notes: string | null;
  organization_name: string | null;
}

// Matches PatientReportDetailResponse returned by GET /api/v1/reports/{id}
export interface ReportDetail extends Omit<Report, 'file_size_kb' | 'organization_name'> {
  ai_analysis: string | null;
  file_size_bytes: number | null;
}

// Matches PatientReportUploadResponse returned by POST /patient/reports/upload
export interface ReportUploadResponse {
  id: string;
  title: string | null;
  upload_type: string | null;
  doctor_name: string | null;
  file_url: string;
  file_type: string;
  file_size_bytes: number;
  ai_analysis_status: string;
  is_report_analysis: boolean;
  created_at: string;
}
