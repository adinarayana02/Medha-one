import { apiRequest, apiStream, triggerRealtimeRefresh } from "@/lib/api-client";

export const aiService = {
  generateQuestions: (payload: {
    category: string;
    difficulty: string;
    language: string;
    num_questions: number;
  }) =>
    apiRequest<{ questions: any[] }>("/ai/interview/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  evaluateInterview: async (payload: {
    question: string;
    candidate_answer: string;
    category: string;
    company?: string;
    position?: string;
    duration_minutes?: number;
  }) => {
    const res = await apiRequest<any>("/ai/interview/evaluate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    triggerRealtimeRefresh("metrics");
    return res;
  },

  analyzeQuestion: async (payload: {
    question: string;
    topic?: string;
    language?: string;
    code_snippet?: string;
  }) => {
    const res = await apiRequest<any>("/ai/analyze-question", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    triggerRealtimeRefresh("metrics");
    return res;
  },

  streamChat: (
    payload: { message: string; context?: string; mode?: string },
    onChunk: (chunk: string) => void
  ) => apiStream("/ai/chat", payload, onChunk),
};
