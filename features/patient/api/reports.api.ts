import { apiClient } from '@/shared/api/client';
import { getAccessToken } from '@/shared/auth/token-storage';
import { getReportApiBase } from '@/shared/auth/tokenUtils';
import { API_URL } from '@/shared/constants/config';
import type { Report, ReportDetail, ReportUploadResponse } from '@/features/patient/types/report';

function extractArray<T>(response: any, key: string): T[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.[key])) return response[key];
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

function extractItem<T>(response: any): T {
  if (response?.data !== undefined) return response.data;
  return response;
}

// POST /api/v1/patient/reports/upload — patient self-upload with AI analysis
// (NOT /reports/upload which is org_admin only)
//
// Uses fetch, not apiClient (Axios), because of an Axios 1.x + React Native FormData
// incompatibility:
//
//   1. apiClient has a default Content-Type: application/json header.
//   2. Passing { headers: { 'Content-Type': undefined } } in the request config does NOT
//      clear that default — mergeConfig's mergeDeepProperties(existingValue, undefined)
//      returns existingValue, so the instance default survives.
//   3. transformRequest then sees hasJSONContentType=true and isFormData=true, so it calls
//      JSON.stringify(formDataToJSON(formData)).
//   4. React Native's FormData has no entries() iterator, so formDataToJSON returns null,
//      and the body becomes the string "null" with Content-Type: application/json.
//   5. FastAPI receives "null" instead of a multipart body → 422
//      "Expected UploadFile, received: <class 'str'>".
//
// fetch has no default headers. The React Native native layer calls FormData.getParts()
// via the bridge and sets multipart/form-data; boundary=… automatically.
export async function uploadReport(formData: FormData): Promise<ReportUploadResponse> {
  console.log('[uploadReport] posting FormData to /patient/reports/upload');

  const token = await getAccessToken();

  const response = await fetch(`${API_URL}/patient/reports/upload`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      // No Content-Type — the platform sets multipart/form-data; boundary=… automatically
    },
    body: formData as any,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const err: any = new Error('Upload failed');
    err.response = { status: response.status, data: body };
    if (response.status === 401) {
      err.userMessage = 'Session expired. Please login again.';
    } else if (response.status === 413) {
      err.userMessage = 'File is too large. Maximum allowed size is 5 MB.';
    } else if (response.status === 415) {
      err.userMessage = 'Only PDF, JPG, and PNG files are accepted.';
    } else if (response.status >= 500) {
      err.userMessage = 'Something went wrong. Please try again later.';
    } else {
      const detail = body?.detail;
      err.userMessage =
        (typeof detail === 'string' ? detail : null) ?? 'Upload failed. Please try again.';
    }
    throw err;
  }

  const data = await response.json();
  return extractItem<ReportUploadResponse>(data);
}

// GET /api/v1/patient/reports — patient's own reports with optional filter
// Uses role from JWT to pick the right base path automatically.
export async function listReports(reportType?: string): Promise<Report[]> {
  const token = await getAccessToken();
  const base  = getReportApiBase(token); // /patient/reports for patients
  const params = reportType ? { report_type: reportType } : undefined;
  const { data } = await apiClient.get(base, { params });
  return extractArray<Report>(data, 'reports');
}

// GET /api/v1/patient/reports/{id} — single report (with AI analysis)
export async function getReport(id: string): Promise<ReportDetail> {
  const token = await getAccessToken();
  const base  = getReportApiBase(token);
  const { data } = await apiClient.get(`${base}/${id}`);
  return extractItem<ReportDetail>(data);
}
