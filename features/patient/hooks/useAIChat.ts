import { useState, useCallback } from 'react';
import { aiApi } from '../api/ai.api';
import type { ChatMessage } from '../types/ai.types';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Hello! I'm Medora AI, your health assistant. Describe your symptoms and I'll help you understand them better.\n\nNote: I provide general health information only. Always consult a doctor for medical advice.",
  timestamp: new Date(),
};

export function useAIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [isLoading, setIsLoading] = useState(false);
  const [remainingCalls, setRemainingCalls] = useState<number | null>(null);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await aiApi.symptomCheck(text.trim());
      console.log('[AI] Response:', JSON.stringify(response));

      if (response.remaining_calls !== undefined) {
        setRemainingCalls(response.remaining_calls);
      }

      if (!response.success) {
        const errMsg = response.error ?? 'Something went wrong. Please try again.';
        setMessages((prev) => [
          ...prev,
          { id: Date.now().toString(), role: 'assistant', content: errMsg, timestamp: new Date() },
        ]);
        return;
      }

      const data = response.data;
      let plainContent = '';

      if (data?.is_general) {
        // General greeting / non-symptom message
        plainContent = data.message ?? data.greeting ?? 'How can I help you?';
      } else if (data?.is_report_analysis) {
        // Report image analysis — use summary as the text bubble
        plainContent = data.summary ?? 'Here is my analysis of your medical report.';
      } else {
        // Symptom diagnosis — greeting is the warm acknowledgment the backend always provides
        plainContent = data?.greeting ?? 'Here is my analysis of your symptoms.';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: plainContent,
          structured: data?.is_general ? undefined : data,
          timestamp: new Date(),
        },
      ]);
    } catch (err: any) {
      console.error('[AI] Error:', err);
      const detail = err.response?.data?.detail;
      const msg = typeof detail === 'string' ? detail : 'Failed to get response. Please try again.';
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: 'assistant', content: msg, timestamp: new Date() },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const clearChat = useCallback(() => {
    setMessages([{ ...WELCOME, timestamp: new Date() }]);
  }, []);

  return { messages, isLoading, remainingCalls, sendMessage, clearChat };
}
