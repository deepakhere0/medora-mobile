export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structured?: AIResponseData;
  timestamp: Date;
}

/**
 * Mirrors the backend SYSTEM_PROMPT JSON schema exactly.
 * Backend key names:  condition_name, detailed_cure.medicines,
 *                     detailed_cure.lifestyle, detailed_cure.warning_signs,
 *                     specialist_reason, alt_specialist_reason, follow_up_question
 */
export interface DetailedCure {
  title?: string;
  home_remedies?: string[];
  /** OTC medicine suggestions — backend key is `medicines` (not medications) */
  medicines?: string[];
  lifestyle?: string[];
  /** Red-flag signs — backend key is `warning_signs` */
  warning_signs?: string[];
}

export interface RecommendedDoctor {
  id: string;
  name: string;
  specialization: string;
  experience_years?: number;
  consultation_fee?: number;
}

export interface AIResponseData {
  is_general?: boolean;
  greeting?: string;
  message?: string;
  /** Backend returns `condition_name` (not `condition`) */
  condition_name?: string;
  severity?: 'mild' | 'moderate' | 'severe' | string;
  detailed_cure?: DetailedCure;
  specialist_type?: string;
  specialist_reason?: string;
  alt_specialist_type?: string;
  alt_specialist_reason?: string;
  follow_up_question?: string;
  recommended_doctors?: RecommendedDoctor[];
  alt_recommended_doctors?: RecommendedDoctor[];
  // Report-analysis fields (image path)
  is_report_analysis?: boolean;
  report_type?: string;
  summary?: string;
  findings?: Array<{
    parameter: string;
    value: string;
    status: 'NORMAL' | 'HIGH' | 'LOW' | 'ABNORMAL' | string;
    explanation: string;
  }>;
  concerns?: string[];
  recommendations?: string | string[];
  disclaimer?: string;
}

export interface SymptomCheckResponse {
  success: boolean;
  data?: AIResponseData;
  error?: string;
  limit_reached?: boolean;
  remaining_calls?: number;
  daily_limit?: number;
}

export interface AIUsage {
  used_today: number;
  daily_limit: number;
  remaining: number;
  reset_time?: string;
}
