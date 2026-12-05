import { apiRequest } from "@/lib/api-client";

export interface PracticeSession {
  id: string;
  type?: "interview" | "analysis" | "coding" | "resume";
  title: string;
  track: string;
  company?: string;
  position?: string;
  date?: string;
  created_at?: string;
  duration?: string;
  duration_minutes?: number;
  score: string | number;
  scoreNumber?: number;
  status: string;
  strengths?: string[];
  recommendation?: string;
}

export interface UserMetrics {
  mockInterviewsCount: number;
  problemsAnalyzedCount: number;
  codingSubmissionsCount: number;
  resumesCount?: number;
  overallReadiness: number;
  activeStreakDays: number;
  sessionsUsed: number;
  sessionsTotal: number;
  creditsRemaining?: number;
  creditsTotal?: number;
  weeklyTrend: {
    mockInterviews: string;
    problemsAnalyzed: string;
    codingSubmissions: string;
    overallReadiness: string;
  };
  recentSessions: PracticeSession[];
  domainReadiness: {
    dsa: number;
    systemDesign: number;
    behavioral: number;
    sql: number;
  };
}

export const DEFAULT_REFERENCE_METRICS: UserMetrics = {
  mockInterviewsCount: 0,
  problemsAnalyzedCount: 0,
  codingSubmissionsCount: 0,
  overallReadiness: 0,
  activeStreakDays: 0,
  sessionsUsed: 0,
  sessionsTotal: 10,
  creditsRemaining: 25,
  creditsTotal: 25,
  weeklyTrend: {
    mockInterviews: "0 recorded",
    problemsAnalyzed: "0 analyzed",
    codingSubmissions: "0 submissions",
    overallReadiness: "Unrated",
  },
  recentSessions: [],
  domainReadiness: {
    dsa: 0,
    systemDesign: 0,
    behavioral: 0,
    sql: 0,
  },
};

export async function fetchLiveUserMetrics(): Promise<UserMetrics> {
  try {
    return await apiRequest<UserMetrics>("/dashboard/metrics");
  } catch {
    return DEFAULT_REFERENCE_METRICS;
  }
}
