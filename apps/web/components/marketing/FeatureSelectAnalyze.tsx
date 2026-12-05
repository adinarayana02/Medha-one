"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { getVideoSources } from "@/lib/media";
import { SearchCode, CheckCircle2, ArrowRight, Play, Pause, Volume2, VolumeX } from "lucide-react";

export function FeatureSelectAnalyze() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <section className="py-20 md:py-24 bg-medha-bg border-t border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            On-Screen Analysis
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Select & <span className="text-brand-orange">Analyze</span>.
          </h2>
          <p className="text-sm text-medha-secondary">
            Highlight any code snippet or algorithmic problem on your screen for instant mathematical complexity deconstruction.
          </p>
        </div>

        {/* Feature Split Card - Inverted with Video Player */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center bg-medha-surface p-8 sm:p-12 rounded-2xl border border-medha-border shadow-card">
          {/* Left Column: Video Player in place of static image */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="bg-brand-navy rounded-xl overflow-hidden border border-white/10 shadow-float relative group">
              {/* Window Header */}
              <div className="px-4 py-2.5 bg-black/70 border-b border-white/10 flex items-center justify-between text-xs text-white">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-red-400" />
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
                  <span className="font-mono text-[11px] text-white/70 ml-2">solution.py • Live Invariant Engine</span>
                </div>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded font-bold font-mono">
                  TESTS: 18/18 PASSED
                </span>
              </div>

              {/* Video Element */}
              <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover"
                >
                  <source src={getVideoSources("code-analysis-demo.mp4").cdn} type="video/mp4" />
                  <source src={getVideoSources("code-analysis-demo.mp4").local} type="video/mp4" />
                </video>

                {/* Video Controls Overlay */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 pointer-events-none">
                  <button
                    onClick={togglePlay}
                    className="p-3 rounded-xl bg-brand-navy/90 hover:bg-brand-navy text-white pointer-events-auto border border-white/20 shadow-card transition-transform hover:scale-110"
                    title={isPlaying ? "Pause Video" : "Play Video"}
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5 fill-white" />}
                  </button>
                  <button
                    onClick={toggleMute}
                    className="p-3 rounded-xl bg-brand-navy/90 hover:bg-brand-navy text-white pointer-events-auto border border-white/20 shadow-card transition-transform hover:scale-110"
                    title={isMuted ? "Unmute Audio" : "Mute Audio"}
                  >
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                </div>

                {/* Bottom Complexity Indicator */}
                <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-mono text-white/80 border border-white/10 flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">O(N^2) Time</span>
                  <span className="text-white/40">•</span>
                  <span className="text-brand-darkOrange font-bold">O(1) Space</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Text Column */}
          <div className="lg:col-span-6 space-y-6 order-1 lg:order-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-brand-orange/10 text-brand-orange text-xs font-semibold">
              <SearchCode className="w-3.5 h-3.5" />
              <span>Algorithmic Deconstruction</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-medha-text font-heading tracking-tight leading-snug">
              Mathematical Invariants & Optimal Complexity Proofs
            </h3>

            <p className="text-sm text-medha-secondary leading-relaxed">
              Don&apos;t just memorize LeetCode answers. Medha-One deconstructs code into fundamental mathematical patterns, ensuring you explain the intuition cleanly to your interviewer.
            </p>

            <div className="space-y-3.5 pt-2">
              {[
                {
                  title: "Strict Big-O Invariant Validation",
                  desc: "Calculates exact worst-case and average-case runtime guarantees."
                },
                {
                  title: "Pattern Recognition across 14 Top Paradigms",
                  desc: "Instantly maps problems to Sliding Window, Monotonic Stack, Trie, or Dynamic Programming."
                },
                {
                  title: "Edge Case Trap Warnings",
                  desc: "Identifies off-by-one indices, empty inputs, and integer overflow traps before you submit."
                }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-medha-text">{item.title}</h4>
                    <p className="text-xs text-medha-secondary mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3">
              <Link
                href="/app/analyze"
                className="h-11 px-5 rounded-btn bg-brand-navy dark:bg-brand-orange hover:bg-medha-surfaceSecondary text-white dark:text-brand-navy text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Analyze Any Question</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
