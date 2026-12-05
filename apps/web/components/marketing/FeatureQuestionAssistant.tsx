"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { getVideoSources } from "@/lib/media";
import { Mic, CheckCircle2, ArrowRight, Play, Pause, Volume2, VolumeX, Maximize2 } from "lucide-react";

export function FeatureQuestionAssistant() {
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
    <section id="features" className="py-20 md:py-24 bg-medha-surface border-t border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            Core Capability
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Introducing <span className="text-brand-orange">Medha-One</span> Question Assistant.
          </h2>
          <p className="text-sm text-medha-secondary">
            Live audio-stream parsing that understands your interviewer, pinpoints algorithmic traps, and formulates high-impact answers.
          </p>
        </div>

        {/* Feature Split Card with Video Player */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center bg-medha-bg p-8 sm:p-12 rounded-2xl border border-medha-border shadow-card">
          {/* Left Text Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-brand-orange/10 text-brand-orange text-xs font-semibold">
              <Mic className="w-3.5 h-3.5" />
              <span>Real-time Voice Detection</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-medha-text font-heading tracking-tight leading-snug">
              Instant Question Transcription & Structured Breakdown
            </h3>

            <p className="text-sm text-medha-secondary leading-relaxed">
              As your interviewer speaks, Medha-One captures the audio stream with Whisper low-latency models, transcribing every nuance and structuring the prompt into clear mathematical and algorithmic constraints.
            </p>

            <div className="space-y-3.5 pt-2">
              {[
                {
                  title: "Sub-300ms Spoken Question Capture",
                  desc: "Zero lag audio transcription tailored to Indian, US, and European accents."
                },
                {
                  title: "Automated Constraint & Edge-Case Extraction",
                  desc: "Instantly flags array boundaries, null handling, integer overflows, and target time bounds."
                },
                {
                  title: "STAR Behavioral Formulation",
                  desc: "Converts leadership scenarios into Situation, Task, Action, and Result talking points."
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
                href="/app/interview"
                className="h-11 px-5 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-xs font-semibold inline-flex items-center gap-2 shadow-subtle transition-colors"
              >
                <span>Launch Mock Interviewer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Column: High-Definition Video Player in place of static card */}
          <div className="lg:col-span-6">
            <div className="bg-brand-navy rounded-xl overflow-hidden border border-white/10 shadow-float relative group">
              {/* Top Window Header */}
              <div className="px-4 py-2.5 bg-black/70 border-b border-white/10 flex items-center justify-between text-xs text-white">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-red-400" />
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
                  <span className="font-mono text-[11px] text-white/70 ml-2">
                    Medha Copilot HUD • Live Audio Sync
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded flex items-center gap-1 font-bold">
                    <span className="w-1.5 h-1.5 rounded-sm bg-emerald-400 animate-pulse" />
                    RECORDING DEMO
                  </span>
                </div>
              </div>

              {/* Embedded Video Element */}
              <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover"
                >
                  <source src={getVideoSources("demo-interview.mp4").cdn} type="video/mp4" />
                  <source src={getVideoSources("demo-interview.mp4").local} type="video/mp4" />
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

                {/* Bottom Video Badge */}
                <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-mono text-white/80 border border-white/10 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-sm bg-brand-orange animate-ping" />
                  <span>Real-time Screen & Audio Stream</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
