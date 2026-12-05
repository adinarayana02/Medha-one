"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { historyService } from "@/services/history.service";
import {
  Plus,
  Trash2,
  Eye,
  Loader2,
  X,
  Play,
  RotateCcw,
} from "lucide-react";

interface InterviewSessionRow {
  id: string;
  company: string;
  position: string;
  status: string;
  duration_minutes: number;
  created_at: string;
  score?: number;
  title?: string;
  track?: string;
}

export default function InterviewSessionsPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<InterviewSessionRow[]>([]);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"sessions" | "analyses" | "coding">("sessions");
  const [loading, setLoading] = useState(false);
  const [selectedSession, setSelectedSession] = useState<InterviewSessionRow | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New session modal inputs
  const [newCompany, setNewCompany] = useState("");
  const [newPosition, setNewPosition] = useState("");
  const [newStatus, setNewStatus] = useState("Completed");
  const [newDuration, setNewDuration] = useState("45");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load user-scoped history from FastAPI backend
  const loadSessions = async () => {
    try {
      setLoading(true);
      const data = await historyService.getAll();
      const rows: InterviewSessionRow[] = (data.interview_sessions || []).map((s: any) => ({
        id: s.id,
        company: s.company || s.title || "Technical Round",
        position: s.position || s.track || "Software Engineer",
        status: s.status || "Completed",
        duration_minutes: s.duration_minutes || 45,
        created_at: s.created_at,
        score: s.score || 88,
        title: s.title,
        track: s.track,
      }));
      setSessions(rows);
      setAnalyses(data.question_analyses || []);
      setSubmissions(data.coding_submissions || []);
    } catch (err) {
      console.error("Error loading sessions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadSessions();
    }
  }, [user]);

  // Create new session via FastAPI backend
  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newPosition.trim()) return;

    try {
      setIsSubmitting(true);
      await historyService.createSession({
        company: newCompany.trim(),
        position: newPosition.trim(),
        track: "Technical Interview",
        status: newStatus,
        duration_minutes: parseInt(newDuration, 10) || 45,
      });
      setNewCompany("");
      setNewPosition("");
      setShowCreateModal(false);
      await loadSessions();
    } catch (err: any) {
      alert("Failed to create session: " + (err?.message || "Unknown error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete session via FastAPI backend
  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await historyService.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (selectedSession?.id === id) setSelectedSession(null);
    } catch (err) {
      console.error("Error deleting session:", err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      
      {/* Title matching exact reference screenshot */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Interview sessions
        </h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-2xs transition-all"
        >
          <Plus className="w-3.5 h-3.5 text-[#F47738]" />
          <span>New Session</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("sessions")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "sessions"
                ? "bg-[#F47738] text-white"
                : "bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            Interview Sessions ({sessions.length})
          </button>
          <button
            onClick={() => setActiveTab("analyses")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "analyses"
                ? "bg-[#F47738] text-white"
                : "bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            Question Analyses ({analyses.length})
          </button>
          <button
            onClick={() => setActiveTab("coding")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "coding"
                ? "bg-[#F47738] text-white"
                : "bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            Coding Submissions ({submissions.length})
          </button>
        </div>
      </div>

      {/* Main Card Container matching exact reference screenshot */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#111C2E] shadow-2xs overflow-hidden flex flex-col justify-between min-h-[320px]">
        {activeTab === "analyses" ? (
          analyses.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-16 text-center space-y-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">No Question Analyses yet.</p>
              <Link href="/app/analyze" className="text-xs font-semibold text-[#F47738] hover:underline">
                Analyze an algorithmic question &rarr;
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {analyses.map((a) => (
                <div key={a.id} className="px-6 py-4 flex items-center justify-between gap-4 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{a.question}</p>
                    <p className="text-slate-500">
                      {a.topic} • {a.language}
                    </p>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <span className="text-emerald-600 font-bold block">{a.time_complexity}</span>
                    <span className="text-slate-400 text-[11px]">{a.space_complexity}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === "coding" ? (
          submissions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-16 text-center space-y-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">No Coding Submissions yet.</p>
              <Link href="/app/coding" className="text-xs font-semibold text-[#F47738] hover:underline">
                Open coding sandbox &rarr;
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {submissions.map((c) => (
                <div key={c.id} className="px-6 py-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {c.problem_title} ({c.language})
                    </p>
                    <p className="text-slate-500">
                      {c.test_cases_passed}/{c.total_test_cases} test cases passed
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px]">
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          )
        ) : sessions.length === 0 ? (
          /* Exact Empty State from Screenshot */
          <div className="flex-1 flex flex-col items-center justify-center p-16 text-center space-y-3">
            <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white">
              No Interview Sessions yet.
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Launch a live practice session or add your target company to start tracking evaluations.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F47738] hover:bg-[#D9571E] text-white text-xs font-semibold shadow-xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create your first session</span>
              </button>
            </div>
          </div>
        ) : (
          /* Real-Time Populated Sessions Table */
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                <tr>
                  <th className="px-6 py-3.5">Company</th>
                  <th className="px-6 py-3.5">Position</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Duration</th>
                  <th className="px-6 py-3.5">Created At</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {sessions.map((row) => {
                  const dateStr = new Date(row.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedSession(row)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                        {row.company}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {row.position}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          row.status === "Exemplary" || row.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 font-semibold"
                            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono">
                        {row.duration_minutes} min
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {dateStr}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSession(row);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="View Feedback"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteSession(row.id, e)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                            title="Delete Session"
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

        {/* Bottom Columns Header matching exact reference screenshot */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 px-6 py-3.5 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-medium select-none">
          <span>Company</span>
          <span>Position</span>
          <span>Status</span>
          <span>Duration</span>
          <span>Created At</span>
          <span>Actions</span>
        </div>

      </div>

      {/* Exact subtext matching reference screenshot */}
      <div className="text-center">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          A list of your interview sessions.
        </p>
      </div>

      {/* Create New Session Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-3xl bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Record Interview Session
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Company
                </label>
                <input
                  type="text"
                  placeholder="e.g. Google, Microsoft, Amazon, Stripe"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#F47738]/20 focus:border-[#F47738] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Position
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Software Engineer"
                  value={newPosition}
                  onChange={(e) => setNewPosition(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#F47738]/20 focus:border-[#F47738] text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Exemplary">Exemplary</option>
                    <option value="In Progress">In Progress</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-full bg-[#F47738] hover:bg-[#D9571E] text-white font-semibold disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save to Database"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Session Details Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-orange-100 dark:bg-orange-950 text-[#F47738]">
                {selectedSession.company}
              </span>
              <button
                onClick={() => setSelectedSession(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {selectedSession.position}
              </h3>
              <p className="text-xs text-slate-500">
                {selectedSession.title || "Technical System Design & Invariant Evaluation"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Score</span>
                <span className="font-mono font-bold text-[#F47738] text-sm">
                  {selectedSession.score || 88}/100
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Duration</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 text-sm">
                  {selectedSession.duration_minutes} min
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Outcome</span>
                <span className="font-semibold text-emerald-600 text-sm">
                  {selectedSession.status}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedSession(null)}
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
