import { apiRequest, triggerRealtimeRefresh } from "@/lib/api-client";

export const historyService = {
  getAll: () =>
    apiRequest<{
      interview_sessions: any[];
      question_analyses: any[];
      coding_submissions: any[];
    }>("/history"),

  createSession: async (payload: {
    company: string;
    position: string;
    track: string;
    status: string;
    duration_minutes: number;
  }) => {
    const res = await apiRequest("/history/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    triggerRealtimeRefresh("metrics");
    return res;
  },

  deleteSession: async (id: string) => {
    const res = await apiRequest(`/history/sessions/${id}`, { method: "DELETE" });
    triggerRealtimeRefresh("metrics");
    return res;
  },
};
