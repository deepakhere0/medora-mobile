import { useState, useCallback } from 'react';
import { aiApi } from '../api/ai.api';
import type { ChatMessage } from '../types/ai.types';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Hello! I'm Medora AI, your health assistant. Describe your symptoms and I'll help you understand them better.\n\nNote: I provide general health information only. Always consult a doctor for medical advice.",
  timestamp: new Date(),
};

export function useAIChat(initialContext?: any) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [remainingCalls, setRemainingCalls] = useState<number | null>(null);
  const [lastReportContext, setLastReportContext] = useState<any>(initialContext || null);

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

  /** Push a user-side file-preview message (called by AIChatScreen after picker) */
  const addFileMessage = useCallback((fileUri: string, fileMime: string, label: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: 'user',
        content: label,
        fileUri,
        fileMime,
        timestamp: new Date(),
      } as ChatMessage,
    ]);
  }, []);

  /** Push a raw AI assistant message (called by AIChatScreen after upload response) */
  const addAIMessage = useCallback((content: string, structured?: ChatMessage['structured']) => {
    if (structured?.is_report_analysis) {
      setLastReportContext({
        summary: structured.summary,
        important_points: structured.important_points,
        values: structured.values,
        explanation: structured.explanation
      });
    }

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: 'assistant',
        content,
        structured,
        timestamp: new Date(),
      } as ChatMessage,
    ]);
  }, []);

  const clearChat = useCallback(() => {
    setMessages([{ ...WELCOME, timestamp: new Date() }]);
    setLastReportContext(null);
  }, []);

  const handleFollowUpQuestion = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const currentContext = lastReportContext;
    if (!currentContext) {
      sendMessage(text);
      return;
    }

    const INDICATOR_ID = 'ctx-indicator-' + Date.now().toString();

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };

    // Add user message + transient indicator in one update
    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: INDICATOR_ID,
        role: 'assistant',
        content: '🧠 Using your recent report...',
        timestamp: new Date(),
      } as ChatMessage,
    ]);

    setIsLoading(true);

    /** Remove the indicator bubble and push the real answer atomically */
    const replaceIndicator = (content: string, structured?: ChatMessage['structured']) => {
      if (structured?.is_report_analysis) {
        setLastReportContext({
          summary: structured.summary,
          important_points: structured.important_points,
          values: structured.values,
          explanation: structured.explanation,
        });
      }
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== INDICATOR_ID),
        {
          id: Date.now().toString(),
          role: 'assistant',
          content,
          structured,
          timestamp: new Date(),
        } as ChatMessage,
      ]);
    };

    try {
      const summary = currentContext.summary?.substring(0, 500) || 'None';
      const important_points = (currentContext.important_points || []).slice(0, 5);
      const values = (currentContext.values || []).slice(0, 10);

      const finalPrompt = `
You are a medical assistant.

Here is a patient's report:

Summary:
${summary}

Important Points:
${important_points.join(", ")}

Key Values:
${values.map((v: any) => `${v.name}: ${v.value} (${v.status})`).join(", ")}

Now answer this question:
${text.trim()}

Rules:
* Keep answer simple
* Do not panic user
* Be clear and helpful

Return JSON:
{
"is_general": true,
"message": "your answer"
}
`.trim();

      // 15-second timeout race
      const TIMEOUT_MS = 15_000;
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('TIMEOUT')), TIMEOUT_MS)
      );

      const response = await Promise.race([
        aiApi.symptomCheck(finalPrompt),
        timeoutPromise,
      ]);

      if (response.remaining_calls !== undefined) {
        setRemainingCalls(response.remaining_calls);
      }

      if (!response.success) {
        replaceIndicator(response.error ?? 'Something went wrong. Please try again.');
        return;
      }

      if (!response.data) {
        replaceIndicator('⚠️ Could not process response. Please try again.');
        return;
      }

      let parsedMessage = '';
      try {
        const data = response.data;
        if (typeof data === 'string') {
          const parsed = JSON.parse(data);
          parsedMessage = parsed.message ?? parsed.greeting ?? '';
        } else {
          parsedMessage = data?.message ?? data?.greeting ?? '';
        }
      } catch (parseError) {
        console.warn('[AI FollowUp] JSON parse error:', parseError);
        replaceIndicator('⚠️ Could not process response. Please try again.');
        return;
      }

      if (!parsedMessage) {
        replaceIndicator('⚠️ Unexpected response format');
        return;
      }

      replaceIndicator(parsedMessage);
    } catch (err: any) {
      console.error('[AI FollowUp] Error:', err);
      if (err?.message === 'TIMEOUT') {
        replaceIndicator('⏳ Taking longer than expected. Please try again.');
      } else {
        const detail = err.response?.data?.detail;
        const msg = typeof detail === 'string' ? detail : 'Failed to get response. Please try again.';
        replaceIndicator(msg);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, lastReportContext, sendMessage]);

  return { messages, isLoading, isUploading, setIsUploading, remainingCalls, lastReportContext, sendMessage, handleFollowUpQuestion, clearChat, addFileMessage, addAIMessage };
}
