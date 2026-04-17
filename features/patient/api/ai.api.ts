import { apiClient } from '@/shared/api/client';
import type { SymptomCheckResponse, AIUsage } from '../types/ai.types';

export const aiApi = {
  symptomCheck: async (message: string): Promise<SymptomCheckResponse> => {
    const { data } = await apiClient.post('/patient/ai/symptom-check', {
      message,
      language: 'auto',
    });
    return data;
  },

  getUsage: async (): Promise<AIUsage> => {
    const { data } = await apiClient.get('/patient/ai/usage');
    return data;
  },
};
