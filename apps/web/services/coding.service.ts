import { apiRequest, triggerRealtimeRefresh } from "@/lib/api-client";

export const codingService = {
  execute: async (payload: {
    problem_title: string;
    language: string;
    code: string;
    submit: boolean;
  }) => {
    const res = await apiRequest<any>("/coding/execute", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (payload.submit) {
      triggerRealtimeRefresh("metrics");
    }
    return res;
  },

  listSubmissions: () => apiRequest<{ submissions: any[] }>("/coding/submissions"),
};
