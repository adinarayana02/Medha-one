import { apiRequest, triggerRealtimeRefresh } from "@/lib/api-client";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  is_read: boolean;
  created_at: string | null;
}

export const notificationService = {
  list: () => apiRequest<{ notifications: NotificationItem[] }>("/notifications"),
  markRead: async (id: string) => {
    const res = await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
    triggerRealtimeRefresh("notifications");
    return res;
  },
  submitContact: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) =>
    apiRequest("/contact", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify(payload),
    }),
};
