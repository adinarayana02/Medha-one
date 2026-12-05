"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getVideoSources } from "@/lib/media";
import {
  Play,
  Download,
  CheckCircle2,
  Home,
  Volume2,
  VolumeX,
  Sparkles,
} from "lucide-react";

const HERO_HIGHLIGHTS = [
  { icon: "🔒", title: "Screen Share Proof" },
  { icon: "🖥️", title: "Hidden in Dock" },
  { icon: "⚙️", title: "Hidden in Task Manager" },
  { icon: "🔄", title: "Zero Tab Switching" },
];

export function Hero() {
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = () => {
    if (!videoRef.current) return;
    const next = !isMuted;
    videoRef.current.muted = next;
    setIsMuted(next);
  };

  return (
    <section className="relative pt-10 pb-16 md:pt-14 md:pb-24 overflow-hidden bg-medha-bg">
      {/* Background Architectural Grid */}
      <div className="absolute inset-0 architectural-grid opacity-35 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Value Proposition, 4 Core Pillars & Actions */}
          <div className="lg:col-span-6 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-medha-surface border border-medha-border shadow-subtle">
              <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
              <span className="text-[11px] font-bold tracking-wider uppercase text-medha-text">
                Real-Time AI Interview & Coding Copilot
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-medha-text font-heading leading-[1.08]">
              Your{" "}
              <span className="text-brand-orange underline decoration-brand-orange/30 decoration-wavy decoration-2">
                Intelligent interview
              </span>{" "}
              <br className="hidden sm:block" />
              support, wherever you connect.
            </h1>

            <p className="text-sm sm:text-base text-medha-secondary max-w-xl leading-relaxed">
              Your private AI desktop buddy for coding interviews, live calls, and tough bugs. Zoom, Google Meet, Teams, Discord, and OBS cannot see it. Ask out loud or snap your screen, get fast answers, and drop clean code straight into your editor.
            </p>

            {/* 4 Key Feature Pills */}
            <ul className="flex flex-wrap gap-2.5 max-w-md pt-1">
              {HERO_HIGHLIGHTS.map((item) => (
                <li
                  key={item.title}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-[#14171D] text-white/95 border border-slate-800 dark:border-white/10 font-mono text-xs sm:text-[13px] font-medium shadow-subtle"
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span>{item.title}</span>
                </li>
              ))}
            </ul>

            {/* Primary & Secondary CTAs */}
            <div className="space-y-3 pt-2 max-w-md">
              <a
                href="/download"
                className="w-full h-12 px-6 rounded-xl bg-brand-navy hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-sm font-semibold inline-flex items-center justify-center gap-2.5 shadow-subtle hover:shadow transition-all duration-150"
              >
                <Download className="w-4 h-4" />
                <span>Download Client</span>
              </a>

              <Link
                href={user ? "/app" : "/app/interview"}
                className="w-full h-11 px-6 rounded-xl bg-medha-surface hover:bg-medha-surfaceSecondary text-medha-text border border-medha-border hover:border-brand-orange/50 text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-150"
              >
                {user ? (
                  <>
                    <Home className="w-4 h-4 text-brand-orange" />
                    <span>Open Dashboard</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-brand-orange fill-brand-orange" />
                    <span>Try Live Web Demo</span>
                  </>
                )}
              </Link>
            </div>

            {/* Quick Reassurance Row */}
            <div className="pt-2 flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-medha-secondary">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="font-medium text-medha-text">25 Free AI Credits Included</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-brand-orange" />
                <span className="font-medium text-medha-text">Works on Zoom, Meet, Teams & IDEs</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Promotional Video Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              <div className="absolute -inset-2 bg-brand-orange/5 dark:bg-brand-orange/10 rounded-2xl transform rotate-1 border border-brand-orange/20 pointer-events-none" />

              <div className="relative bg-brand-navy text-white rounded-xl shadow-float border border-white/10 overflow-hidden font-sans">
                <div className="px-4 py-2.5 bg-black/60 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-sm bg-red-500/80 shrink-0" />
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80 shrink-0" />
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80 shrink-0" />
                    <span className="font-mono text-[11px] text-white/75 ml-1.5 truncate">
                      Medha-One • Live Preview
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-mono text-white inline-flex items-center gap-1 transition-colors"
                      aria-label={isMuted ? "Unmute hero video" : "Mute hero video"}
                    >
                      {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3 text-emerald-400" />}
                      <span>{isMuted ? "Unmute" : "Sound On"}</span>
                    </button>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-sm bg-emerald-400 animate-pulse" />
                      INVISIBLE
                    </span>
                  </div>
                </div>

                <div className="relative aspect-video bg-black">
                  <video
                    ref={videoRef}
                    preload="metadata"
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    controls
                    className="w-full h-full object-contain"
                  >
                    <source src={getVideoSources("hero-promotion.mp4").cdn} type="video/mp4" />
                    <source src={getVideoSources("hero-promotion.mp4").local} type="video/mp4" />
                  </video>
                </div>

                <div className="px-4 py-2 bg-black/50 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/70">
                  <span>Compatible with HackerRank, LeetCode, Zoom, Meet & Teams</span>
                  <span className="font-mono text-[10px] text-brand-darkOrange">Windows & macOS Ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
