"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getVideoSources } from "@/lib/media";
import { dashboardService } from "@/services/dashboard.service";
import { DEFAULT_REFERENCE_METRICS, UserMetrics } from "@/lib/user-metrics";
import { apiRequest, MEDHA_REFRESH_EVENT } from "@/lib/api-client";
import {
  Download,
  ArrowRight,
  Play,
  Flame,
  Target,
  Activity,
  Code2,
  SearchCode,
} from "lucide-react";

export default function AppPage() {
  const { user, refreshUser } = useAuth();
  const [isPlaying, setIsPlaying] = useState(false);
  const [desiModeActive, setDesiModeActive] = useState(Boolean(user?.desiMode));
  const [metrics, setMetrics] = useState<UserMetrics>(DEFAULT_REFERENCE_METRICS);

  const loadMetrics = useCallback(async () => {
    try {
      const data = await dashboardService.getMetrics();
      setMetrics(data);
    } catch {
      // keep fallback
    }
  }, []);

  useEffect(() => {
    setDesiModeActive(Boolean(user?.desiMode));
  }, [user?.desiMode]);

  useEffect(() => {
    loadMetrics();
    window.addEventListener(MEDHA_REFRESH_EVENT, loadMetrics);
    return () => window.removeEventListener(MEDHA_REFRESH_EVENT, loadMetrics);
  }, [loadMetrics]);

  const userName =
    user?.name?.split(" ")[0] ||
    (user?.email ? user.email.split("@")[0] : "Engineer");

  const handleToggleDesiMode = async () => {
    try {
      const res = await apiRequest<{ desi_mode_active: boolean }>("/users/desi-mode", {
        method: "POST",
      });
      setDesiModeActive(res.desi_mode_active);
      await refreshUser();
    } catch {
      setDesiModeActive((prev) => !prev);
    }
  };

  const toggleVideo = () => {
    const video = document.getElementById("walkthrough-video") as HTMLVideoElement;
    if (video) {
      if (video.paused) {
        video.play();
        setIsPlaying(true);
      } else {
        video.pause();
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Top Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Hi {userName}.
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Three steps to land the offer. Live telemetry synced with PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#F47738]" />
            <span className="font-bold font-mono">{metrics.activeStreakDays}d streak</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-600" />
            <span className="font-bold font-mono">{metrics.overallReadiness}% readiness</span>
          </div>
        </div>
      </div>

      {/* Live Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Mock Interviews</span>
            <Activity className="w-3.5 h-3.5 text-[#F47738]" />
          </div>
          <p className="text-2xl font-extrabold font-mono">{metrics.mockInterviewsCount}</p>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400">{metrics.weeklyTrend.mockInterviews}</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Problems Analyzed</span>
            <SearchCode className="w-3.5 h-3.5 text-[#F47738]" />
          </div>
          <p className="text-2xl font-extrabold font-mono">{metrics.problemsAnalyzedCount}</p>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400">{metrics.weeklyTrend.problemsAnalyzed}</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Coding Submissions</span>
            <Code2 className="w-3.5 h-3.5 text-[#F47738]" />
          </div>
          <p className="text-2xl font-extrabold font-mono">{metrics.codingSubmissionsCount}</p>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400">{metrics.weeklyTrend.codingSubmissions}</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>AI Credits Balance</span>
            <Target className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#F47738]">
            {metrics.creditsRemaining ?? user?.creditsRemaining ?? 25}
          </p>
          <p className="text-[11px] text-slate-500">
            of {metrics.creditsTotal ?? user?.creditsTotal ?? 25} available
          </p>
        </div>
      </div>

      {/* 4 Step Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              OPTIONAL
            </span>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2">
              Add your resume
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Lets Medha-One tailor answers to your background.
            </p>
          </div>
          <div className="mt-6">
            <Link
              href="/app/resume"
              className="w-full inline-flex items-center justify-center py-2 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all text-center"
            >
              Upload
            </Link>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              STEP 1
            </span>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2">
              Try a free session
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              10 free minutes. See how it works before you buy.
            </p>
          </div>
          <div className="mt-6">
            <Link
              href="/app/interview"
              className="w-full inline-flex items-center justify-center py-2 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all text-center"
            >
              Create session
            </Link>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              STEP 2
            </span>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2">
              Buy credits
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Pay once. Credits never expire. No subscription.
            </p>
          </div>
          <div className="mt-6">
            <Link
              href="/app/billing"
              className="w-full inline-flex items-center justify-center py-2 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all text-center"
            >
              Get credits
            </Link>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              STEP 3
            </span>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2">
              Run a real interview
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Use Medha-One in the interview that counts. Get the offer.
            </p>
          </div>
          <div className="mt-6">
            <Link
              href="/app/billing"
              className="w-full inline-flex items-center justify-center py-2 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all text-center"
            >
              Upgrade to start
            </Link>
          </div>
        </div>
      </div>

      {/* Domain Readiness + Recent Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Domain Readiness</h3>
          {[
            { label: "DSA & Algorithms", val: metrics.domainReadiness.dsa },
            { label: "System Design", val: metrics.domainReadiness.systemDesign },
            { label: "Behavioral / STAR", val: metrics.domainReadiness.behavioral },
            { label: "SQL & Data", val: metrics.domainReadiness.sql },
          ].map((d) => (
            <div key={d.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{d.label}</span>
                <span className="font-mono font-bold">{d.val}%</span>
              </div>
              <div className="h-1.5 rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-[#F47738] rounded" style={{ width: `${Math.min(100, d.val)}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Practice Sessions</h3>
            <Link href="/app/history" className="text-xs font-semibold text-[#F47738] hover:underline">
              View all &rarr;
            </Link>
          </div>
          {metrics.recentSessions.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No practice sessions recorded yet. Start a mock interview or code evaluation to populate live metrics.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {metrics.recentSessions.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{s.title}</p>
                    <p className="text-[11px] text-slate-400">
                      {s.track} • {s.date}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {s.score}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section: See Medha-One in action */}
      <div
        id="see-in-action"
        className="p-6 lg:p-7 rounded-3xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
            See Medha-One in action
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Your real-time interview assistant — invisible to interviewers, screen shares, and screenshots.
          </p>
        </div>

        <div className="relative rounded-2xl overflow-hidden bg-black aspect-video max-h-[460px] w-full border border-slate-200/60 dark:border-slate-800 flex items-center justify-center group shadow-md">
          <video
            id="walkthrough-video"
            preload="metadata"
            className="w-full h-full object-contain"
            controls
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            <source src={getVideoSources("dashboard-demo.mp4").cdn} type="video/mp4" />
            <source src={getVideoSources("dashboard-demo.mp4").local} type="video/mp4" />
          </video>
          {!isPlaying && (
            <button
              onClick={toggleVideo}
              className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors"
              aria-label="Play Walkthrough Video"
            >
              <div className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105">
                <Play className="w-7 h-7 fill-white translate-x-0.5" />
              </div>
            </button>
          )}
        </div>

        <div>
          <Link
            href="/app/interview"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#F47738] transition-colors"
          >
            <span>Learn how to use</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Section: Desi Mode Banner */}
      <div
        onClick={handleToggleDesiMode}
        className="p-4 rounded-2xl bg-[#FFF6EE] dark:bg-orange-950/25 border border-orange-200/60 dark:border-orange-900/40 flex items-center justify-between hover:border-orange-300 transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">🇮🇳</span>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-xs text-slate-900 dark:text-white">
              Desi Mode
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 font-mono">
              NEW
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Answers that sound like <strong className="text-slate-900 dark:text-white font-semibold">you</strong>, not a robot. Desi style.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {desiModeActive && (
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Active
            </span>
          )}
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#F47738] group-hover:translate-x-1 transition-all" />
        </div>
      </div>

      {/* Section: Get the desktop app */}
      <div
        id="desktop-download"
        className="p-6 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Get the desktop app
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Alt-question detection, auto-updates, better performance.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <a
            href="/api/v1/download/desktop"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Windows (.exe)</span>
          </a>

          <Link
            href="/app/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all shadow-2xs"
          >
            <span>macOS / Linux Source Sync</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
