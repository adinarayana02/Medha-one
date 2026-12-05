import { apiRequest, triggerRealtimeRefresh } from "@/lib/api-client";

export interface ResumeDoc {
  id: string;
  name: string;
  file_type: string;
  file_size: string;
  target_role: string;
  resume_text?: string;
  ats_score?: number;
  status?: string;
  created_at: string;
}

export interface ResumeAnalysisInsights {
  ats_score: number;
  detected_skills: string[];
  strengths: string[];
  improvement_recommendations: string[];
  targeted_interview_questions: string[];
}

export const resumeService = {
  list: () => apiRequest<{ resumes: ResumeDoc[] }>("/resumes"),

  upload: async (file: File, targetRole: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_role", targetRole);
    const res = await apiRequest<{ resume: ResumeDoc; analysis: ResumeAnalysisInsights }>(
      "/resumes/upload",
      { method: "POST", body: formData }
    );
    triggerRealtimeRefresh("resumes");
    return res;
  },

  createFromText: async (payload: {
    name: string;
    target_role: string;
    resume_text: string;
    file_type?: string;
    file_size?: string;
  }) => {
    const res = await apiRequest<any>("/resumes", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    triggerRealtimeRefresh("resumes");
    return res;
  },

  analyzeText: (resume_text: string, target_role: string) =>
    apiRequest<ResumeAnalysisInsights>("/ai/resume/analyze", {
      method: "POST",
      body: JSON.stringify({ resume_text, target_role }),
    }),

  remove: async (id: string) => {
    const res = await apiRequest(`/resumes/${id}`, { method: "DELETE" });
    triggerRealtimeRefresh("resumes");
    return res;
  },
};
