"use client";

import React, { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Sparkles } from "lucide-react";

export function CompanyLogos() {
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");

  const companies = [
    {
      name: "Google",
      role: "L4 / L5 SWE",
      svg: (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.04 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
          />
        </svg>
      ),
    },
    {
      name: "Microsoft",
      role: "Senior Distributed Architect",
      svg: (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
          <path fill="#F25022" d="M1 1h10v10H1z" />
          <path fill="#00A4EF" d="M1 13h10v10H1z" />
          <path fill="#7FBA00" d="M13 1h10v10H13z" />
          <path fill="#FFB900" d="M13 13h10v10H13z" />
        </svg>
      ),
    },
    {
      name: "Amazon",
      role: "SDE II / SDE III",
      svg: (
        <svg className="w-5 h-5 shrink-0 text-[#FF9900]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.62 17.07c-2.82 2.08-6.9 3.19-10.45 1.57-.49-.23-.08-.75.33-.56 3.18 1.45 7.02.6 9.61-1.3.4-.29.83.08.51.29zM14.6 16.03c-.36-.46-2.38-.22-3.3-.11-.28.03-.32-.22-.07-.39 1.62-1.12 4.28-.8 4.6.21.31 1.01-1.28 3.51-2.93 4.8-.25.2-.47.09-.34-.17.43-.88 2.4-3.88 2.04-4.34z" />
          <path d="M14.25 10.46c0 1.94-.79 3.32-2.39 3.32-.97 0-1.57-.61-1.57-1.57 0-1.87 1.47-2.3 3.96-2.3v.55zm2.75 4.67c-.11-.2-.14-.54-.14-.85v-5.2c0-2.3-1.39-3.38-3.77-3.38-2.09 0-3.69 1.05-4.04 2.87-.06.29.13.43.34.45l2.25.17c.21 0 .34-.14.39-.36.31-.91.95-1.39 2.01-1.39 1.09 0 1.77.56 1.77 1.73v.52c-2.9.06-5.83.6-5.83 3.65 0 1.83 1.15 2.89 2.76 2.89 1.45 0 2.44-.75 2.92-1.82.26.79.88 1.25 1.81 1.25.75 0 1.43-.28 1.89-.73.19-.19.16-.36-.02-.49l-1.56-1.14-.81.68z" />
        </svg>
      ),
    },
    {
      name: "Meta",
      role: "E4 / E5 Production",
      svg: (
        <svg className="w-5 h-5 shrink-0 text-[#0668E1]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96A10 10 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z" />
        </svg>
      ),
    },
    {
      name: "Uber",
      role: "Mobility Infrastructure",
      svg: (
        <svg className="w-5 h-5 shrink-0 text-medha-text" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v7h-2zm0 8h2v2h-2z" />
        </svg>
      ),
    },
    {
      name: "Stripe",
      role: "Staff Payments Engineer",
      svg: (
        <svg className="w-5 h-5 shrink-0 text-[#635BFF]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697.5 12.234.5 6.085.5 2.016 3.656 2.016 8.784c0 6.643 9.152 5.568 9.152 8.441 0 .998-.808 1.454-2.184 1.454-2.437 0-5.034-1.009-6.9-2.021l-.926 5.552c1.782.793 4.675 1.29 8.046 1.29 6.414 0 10.78-3.078 10.78-8.406 0-6.993-9.014-5.944-9.014-8.444z" />
        </svg>
      ),
    },
    {
      name: "Razorpay",
      role: "Platform Lead",
      svg: (
        <svg className="w-5 h-5 shrink-0 text-[#0C2340] dark:text-[#2B83EA]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.436 0l-11.91 7.773-4.457 4.15 4.544 1.77 11.823-13.693zm-10.742 10.154l-5.694 2.222-6 11.624h4.436l3.35-6.505 3.908-7.341zm-1.026 8.358l-2.02 3.92h14.924l-3.32-9.743-9.584 5.823z" />
        </svg>
      ),
    },
    {
      name: "Swiggy",
      role: "Dispatch Routing Engine",
      svg: (
        <svg className="w-5 h-5 shrink-0 text-[#FC8019]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C7.24 0 3.37 3.87 3.37 8.63c0 6.27 7.42 14.54 8.08 15.26.15.16.35.25.55.25s.4-.09.55-.25c.66-.72 8.08-8.99 8.08-15.26C20.63 3.87 16.76 0 12 0zm0 13c-2.41 0-4.37-1.96-4.37-4.37S9.59 4.26 12 4.26s4.37 1.96 4.37 4.37S14.41 13 12 13z" />
        </svg>
      ),
    },
    {
      name: "Flipkart",
      role: "Flash Scale Platform",
      svg: (
        <svg className="w-5 h-5 shrink-0 text-[#2874F0]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.8 3H5.2C4 3 3 4 3 5.2v13.6C3 20 4 21 5.2 21h13.6c1.2 0 2.2-1 2.2-2.2V5.2C21 4 20 3 18.8 3zm-3.1 4.7h-3.4v2.4h3.1v2.1h-3.1v4.4H9.7V5.4h6v2.3z" />
        </svg>
      ),
    },
  ];

  // Quadruple items for an endless, uninterrupted marquee loop
  const marqueeItems = [...companies, ...companies, ...companies, ...companies];

  return (
    <section className="py-8 sm:py-10 bg-medha-surface border-y border-medha-border relative overflow-hidden select-none">
      {/* Dynamic Keyframes for Left-to-Right and Right-to-Left Infinite Motion */}
      <style>{`
        @keyframes medhaMarqueeLTR {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }
        @keyframes medhaMarqueeRTL {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .medha-marquee-track-ltr {
          display: flex;
          width: max-content;
          animation: medhaMarqueeLTR 24s linear infinite;
          will-change: transform;
        }
        .medha-marquee-track-rtl {
          display: flex;
          width: max-content;
          animation: medhaMarqueeRTL 24s linear infinite;
          will-change: transform;
        }
        .medha-marquee-track-ltr:hover,
        .medha-marquee-track-rtl:hover,
        .medha-marquee-paused {
          animation-play-state: paused !important;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          {/* Section Heading matching user prompt */}
          <p className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-medha-secondary font-heading">
            Engineers prepared with <span className="text-brand-orange">Medha-One</span> have cracked rounds at
          </p>

          {/* User-friendly motion controls */}
          <div className="flex items-center gap-2 bg-medha-bg px-2 py-1 rounded-md border border-medha-border text-xs text-medha-secondary">
            <span className="text-[11px] font-medium text-medha-muted">Motion:</span>
            <button
              onClick={() => setDirection("ltr")}
              className={`px-2 py-0.5 rounded font-semibold text-[11px] transition-colors ${
                direction === "ltr"
                  ? "bg-brand-orange text-white"
                  : "hover:text-medha-text"
              }`}
              title="Motion from Left to Right"
            >
              Left to Right &rarr;
            </button>
            <button
              onClick={() => setDirection("rtl")}
              className={`px-2 py-0.5 rounded font-semibold text-[11px] transition-colors ${
                direction === "rtl"
                  ? "bg-brand-orange text-white"
                  : "hover:text-medha-text"
              }`}
              title="Motion from Right to Left"
            >
              &larr; Right to Left
            </button>
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-1 rounded hover:bg-medha-surfaceSecondary text-medha-text transition-colors ml-1 border-l border-medha-border pl-1.5"
              title={isPaused ? "Play Motion" : "Pause Motion"}
            >
              {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* Marquee Viewport with Edge Fade Gradients */}
      <div className="relative w-full overflow-hidden py-1">
        {/* Left Fade Gradient Mask */}
        <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-medha-surface to-transparent z-10 pointer-events-none" />

        {/* Right Fade Gradient Mask */}
        <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-l from-medha-surface to-transparent z-10 pointer-events-none" />

        {/* Continuous Animated Marquee Track */}
        <div
          className={`${
            direction === "ltr" ? "medha-marquee-track-ltr" : "medha-marquee-track-rtl"
          } ${isPaused ? "medha-marquee-paused" : ""} items-center gap-6 sm:gap-8`}
        >
          {marqueeItems.map((c, idx) => (
            <div
              key={`${c.name}-${idx}`}
              className="group flex items-center gap-3 px-4 py-2.5 rounded-lg bg-medha-bg border border-medha-border hover:border-brand-orange/40 hover:shadow-subtle transition-all duration-150 shrink-0 cursor-default"
            >
              <div className="w-7 h-7 rounded-md bg-white p-1 border border-brand-orange/20 shadow-subtle flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                {c.svg}
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-extrabold text-sm sm:text-base tracking-tight text-medha-text group-hover:text-brand-orange transition-colors leading-none">
                  {c.name}
                </span>
                <span className="text-[10px] font-mono text-medha-muted mt-0.5 leading-none">
                  {c.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
