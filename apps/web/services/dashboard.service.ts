import { apiRequest } from "@/lib/api-client";
import type { UserMetrics } from "@/lib/user-metrics";

export interface StreakSummary {
  streak_days: number;
  active_dates: string[];
  last_activity: string | null;
  readiness_scores: {
    dsa: number;
    system_design: number;
    behavioral: number;
    sql: number;
    overall: number;
  };
}

export const dashboardService = {
  getMetrics: () => apiRequest<UserMetrics>("/dashboard/metrics"),
  getStreaks: () => apiRequest<StreakSummary>("/streaks"),
  getCredits: () => apiRequest<any>("/credits/balance"),
};
