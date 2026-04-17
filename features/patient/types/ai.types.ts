export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structured?: AIResponseData;
  timestamp: Date;
}

export interface DetailedCure {
  immediate_steps?: string[];
  home_remedies?: string[];
  medications?: string[];
  when_to_see_doctor?: string;
}

export interface RecommendedDoctor {
  id: string;
  name: string;
  specialization: string;
  experience_years?: number;
}

export interface AIResponseData {
  is_general?: boolean;
  greeting?: string;
  message?: string;
  condition?: string;
  severity?: 'mild' | 'moderate' | 'severe' | string;
  specialist_type?: string;
  alt_specialist_type?: string;
  brief_advice?: string;
  detailed_cure?: DetailedCure;
  disclaimer?: string;
  recommended_doctors?: RecommendedDoctor[];
  alt_recommended_doctors?: RecommendedDoctor[];
  // report analysis fields
  is_report_analysis?: boolean;
  summary?: string;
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
