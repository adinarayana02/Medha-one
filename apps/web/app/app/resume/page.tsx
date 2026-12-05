"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { resumeService, ResumeAnalysisInsights, ResumeDoc } from "@/services/resume.service";
import {
  FileText,
  Upload,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  Plus,
  Loader2,
  X,
} from "lucide-react";

export default function ResumeDocumentsPage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<ResumeDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedResume, setSelectedResume] = useState<ResumeDoc | null>(null);
  const [selectedInsights, setSelectedInsights] = useState<ResumeAnalysisInsights | null>(null);
  const [analyzingInsights, setAnalyzingInsights] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Form states for manual or file upload
  const [docName, setDocName] = useState("");
  const [targetRole, setTargetRole] = useState("Senior Software Engineer");
  const [resumeContent, setResumeContent] = useState("");

  // Load user-scoped resumes from FastAPI backend
  const loadResumes = async () => {
    try {
      setLoading(true);
      const res = await resumeService.list();
      setResumes(res.resumes || []);
    } catch (err) {
      console.error("Error loading resumes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadResumes();
    }
  }, [user]);

  const openResumeDetails = async (doc: ResumeDoc) => {
    setSelectedResume(doc);
    setSelectedInsights(null);
    if (doc.resume_text) {
      try {
        setAnalyzingInsights(true);
        const insights = await resumeService.analyzeText(doc.resume_text, doc.target_role || "Software Engineer");
        setSelectedInsights(insights);
      } catch {
        // fallback handled cleanly in modal
      } finally {
        setAnalyzingInsights(false);
      }
    }
  };

  // Handle real multipart file upload + backend pypdf/ATS extraction
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const res = await resumeService.upload(file, targetRole || "Senior Software Engineer");
      await loadResumes();
      setShowUploadModal(false);
      setSelectedResume(res.resume);
      setSelectedInsights(res.analysis);
    } catch (err: any) {
      alert("Error uploading resume: " + (err?.message || "Upload failed"));
    } finally {
      setUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  // Handle manual resume text submit
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;

    try {
      setUploading(true);
      const res = await resumeService.createFromText({
        name: docName.trim(),
        file_type: "TEXT",
        file_size: `${Math.max(1, Math.ceil((resumeContent.length || 120) / 1024))} KB`,
        target_role: targetRole.trim() || "Senior Software Engineer",
        resume_text:
          resumeContent.trim() ||
          "Senior engineering resume with Python, FastAPI, PostgreSQL, Docker, and system design experience.",
      });
      setDocName("");
      setResumeContent("");
      setShowUploadModal(false);
      await loadResumes();
      if (res.resume) {
        setSelectedResume(res.resume);
        setSelectedInsights(res);
      }
    } catch (err: any) {
      alert("Failed to analyze resume: " + (err?.message || "Unknown error"));
    } finally {
      setUploading(false);
    }
  };

  // Delete resume via backend API
  const handleDeleteResume = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await resumeService.remove(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      if (selectedResume?.id === id) {
        setSelectedResume(null);
        setSelectedInsights(null);
      }
    } catch (err) {
      console.error("Failed to delete resume:", err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      
      {/* Header matching reference */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Resume / Documents
        </h1>
        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-2xs transition-all"
        >
          <Plus className="w-3.5 h-3.5 text-[#F47738]" />
          <span>Add Resume</span>
        </button>
      </div>

      {/* Main Card Container matching screenshot */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#111C2E] shadow-2xs overflow-hidden flex flex-col justify-between min-h-[320px]">
        
        {resumes.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-3">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              No Resumes or Documents yet.
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Upload your resume so Medha-One can customize your technical questions and live answers.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setShowUploadModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F47738] hover:bg-[#D9571E] text-white text-xs font-semibold shadow-xs transition-all"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload your first resume</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                <tr>
                  <th className="px-6 py-3.5">Document Name</th>
                  <th className="px-6 py-3.5">Target Position</th>
                  <th className="px-6 py-3.5">ATS Score</th>
                  <th className="px-6 py-3.5">Size</th>
                  <th className="px-6 py-3.5">Created At</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {resumes.map((doc) => {
                  const dateStr = new Date(doc.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => openResumeDetails(doc)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#F47738]" />
                        <span>{doc.name}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {doc.target_role}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400">
                          {doc.ats_score ? `${doc.ats_score}/100` : "88/100"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono">
                        {doc.file_size}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {dateStr}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openResumeDetails(doc);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="View ATS Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteResume(doc.id, e)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Bottom Table Columns Header shown matching screenshot */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 px-6 py-3.5 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-medium select-none">
          <span>Company / Role</span>
          <span>Position</span>
          <span>Status</span>
          <span>ATS Score</span>
          <span>Created At</span>
          <span>Actions</span>
        </div>
      </div>

      {/* Subtext matching reference */}
      <div className="text-center">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          A list of your resumes and uploaded documents.
        </p>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-3xl bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Upload Resume Document
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Drag & Drop File Upload */}
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center space-y-2 hover:border-[#F47738] transition-colors cursor-pointer relative">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
                disabled={uploading}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Upload className="w-8 h-8 text-[#F47738] mx-auto" />
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Click to browse or drop file here
              </div>
              <p className="text-[11px] text-slate-400">
                Supports PDF, DOCX, TXT up to 10MB
              </p>
            </div>

            <div className="text-center text-xs text-slate-400">— OR ENTER DETAILS MANUALLY —</div>

            <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Resume Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior_Backend_2026.pdf"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F47738]/20 focus:border-[#F47738]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Software Engineer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F47738]/20 focus:border-[#F47738]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !docName.trim()}
                  className="px-5 py-2 rounded-full bg-[#F47738] hover:bg-[#D9571E] text-white font-semibold disabled:opacity-50"
                >
                  {uploading ? "Saving..." : "Save Resume"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 uppercase">
                ATS Score: {selectedResume.ats_score || 88}/100
              </span>
              <button
                onClick={() => setSelectedResume(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedResume.name}
              </h3>
              <p className="text-xs text-slate-500">
                Target Role: {selectedResume.target_role}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-3 max-h-80 overflow-y-auto">
              {analyzingInsights ? (
                <p className="text-slate-500">Analyzing ATS keywords and targeted questions...</p>
              ) : selectedInsights ? (
                <>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      Detected Technical Skills
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedInsights.detected_skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded bg-orange-100/80 dark:bg-orange-950/60 text-[#D9571E] dark:text-orange-300 font-mono text-[11px]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Strengths</div>
                    <ul className="list-disc pl-4 space-y-1">
                      {selectedInsights.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      Targeted Interview Questions
                    </div>
                    <ul className="list-disc pl-4 space-y-1">
                      {selectedInsights.targeted_interview_questions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <p>{selectedResume.resume_text || "Resume indexed and ready for interview context."}</p>
              )}
              <p>
                Status: <span className="text-emerald-600 font-semibold">{selectedResume.status || "Analyzed"}</span>
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedResume(null)}
                className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
