import { apiRequest } from "@/lib/api-client";

export const platformService = {
  getAnalytics: () => apiRequest<any>("/platform/analytics"),
  listUsers: () => apiRequest<any[]>("/platform/users"),
  grantCredits: (userId: string, credits: number = 50) =>
    apiRequest<{ credits_remaining: number }>(`/platform/users/${userId}/credits`, {
      method: "POST",
      body: JSON.stringify({ credits }),
    }),
  updateRole: (userId: string, role: "user" | "admin") =>
    apiRequest(`/platform/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
};
