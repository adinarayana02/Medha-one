"use client";

import React, { useState } from "react";
import { CheckCircle2, Pause, Play } from "lucide-react";

export function PlatformIntegrations() {
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState<"rtl" | "ltr">("rtl");

  const platforms = [
    { name: "Zoom Meetings", category: "Video Conferencing", status: "Supported" },
    { name: "Google Meet", category: "Browser & App", status: "Supported" },
    { name: "Microsoft Teams", category: "Desktop & Web", status: "Supported" },
    { name: "Cisco Webex", category: "Enterprise Calls", status: "Supported" },
    { name: "HackerRank", category: "Coding Assessments", status: "Supported" },
    { name: "LeetCode Live", category: "Mock IDE", status: "Supported" },
    { name: "CodeSignal", category: "OA & Live Coding", status: "Supported" },
    { name: "Karat", category: "Technical Screen", status: "Supported" },
  ];

  const marqueeItems = [...platforms, ...platforms, ...platforms, ...platforms];

  return (
    <section id="platforms" className="py-16 md:py-20 bg-medha-surface border-t border-medha-border text-center overflow-hidden select-none">
      <style>{`
        @keyframes platformMarqueeRTL {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        @keyframes platformMarqueeLTR {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }
        .platform-marquee-track-rtl {
          display: flex;
          width: max-content;
          animation: platformMarqueeRTL 28s linear infinite;
          will-change: transform;
        }
        .platform-marquee-track-ltr {
          display: flex;
          width: max-content;
          animation: platformMarqueeLTR 28s linear infinite;
          will-change: transform;
        }
        .platform-marquee-track-rtl:hover,
        .platform-marquee-track-ltr:hover,
        .platform-marquee-paused {
          animation-play-state: paused !important;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mx-auto space-y-3 mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            Universal Compatibility
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Works on <span className="text-brand-orange">every interview platform</span>.
          </h2>
          <p className="text-sm text-medha-secondary">
            Medha-One runs as an isolated OS-level transparent overlay that never hooks into the browser DOM or shares your video feed.
          </p>
        </div>

        {/* Motion controls matching Companies marquee */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 bg-medha-bg px-2.5 py-1 rounded-md border border-medha-border text-xs text-medha-secondary">
            <span className="text-[11px] font-medium text-medha-muted">Motion:</span>
            <button
              type="button"
              onClick={() => setDirection("rtl")}
              className={`px-2 py-0.5 rounded font-semibold text-[11px] transition-colors ${
                direction === "rtl" ? "bg-brand-orange text-white" : "hover:text-medha-text"
              }`}
              title="Motion from Right to Left"
            >
              &larr; Right to Left
            </button>
            <button
              type="button"
              onClick={() => setDirection("ltr")}
              className={`px-2 py-0.5 rounded font-semibold text-[11px] transition-colors ${
                direction === "ltr" ? "bg-brand-orange text-white" : "hover:text-medha-text"
              }`}
              title="Motion from Left to Right"
            >
              Left to Right &rarr;
            </button>
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              className="p-1 rounded hover:bg-medha-surfaceSecondary text-medha-text transition-colors ml-1 border-l border-medha-border pl-1.5"
              title={isPaused ? "Play Motion" : "Pause Motion"}
              aria-label={isPaused ? "Play Motion" : "Pause Motion"}
            >
              {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* Marquee Viewport with Edge Fade Gradients */}
      <div className="relative w-full overflow-hidden py-1">
        <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-medha-surface to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-l from-medha-surface to-transparent z-10 pointer-events-none" />

        <div
          className={`${
            direction === "rtl" ? "platform-marquee-track-rtl" : "platform-marquee-track-ltr"
          } ${isPaused ? "platform-marquee-paused" : ""} items-center gap-5 sm:gap-6`}
        >
          {marqueeItems.map((p, idx) => (
            <div
              key={`${p.name}-${idx}`}
              className="w-52 sm:w-56 p-4 rounded-xl bg-medha-bg border border-medha-border shadow-subtle flex flex-col items-center justify-center space-y-1 hover:border-brand-orange/40 transition-colors shrink-0"
            >
              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold mb-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>{p.status}</span>
              </div>
              <p className="font-bold text-xs sm:text-sm text-medha-text">{p.name}</p>
              <p className="text-[10px] text-medha-muted font-mono">{p.category}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
