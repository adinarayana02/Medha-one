"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { getVideoSources } from "@/lib/media";
import { Play, Monitor, ShieldCheck, CheckCircle2, Video, Volume2, VolumeX } from "lucide-react";

export function DemoActionSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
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
    <section id="how-it-works" className="py-20 md:py-24 bg-medha-surface border-t border-medha-border text-center">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            Live Demonstration
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            See <span className="text-brand-orange">Medha-One</span> in action.
          </h2>
          <p className="text-sm text-medha-secondary">
            Watch how the non-intrusive desktop window floats transparently above coding portals and video conferences during real interview rounds.
          </p>
        </div>

        {/* Video Frame */}
        <div className="max-w-4xl mx-auto rounded-2xl bg-brand-navy p-3 sm:p-5 border border-white/10 shadow-float relative overflow-hidden text-left">
          {/* Top Window Bar */}
          <div className="px-4 py-2 bg-black/60 rounded-t-xl border-b border-white/10 flex items-center justify-between text-xs text-white/70">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-400" />
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
              <span className="font-mono text-[11px] ml-2">Medha-One Desktop Live Session</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/20 px-2 py-0.5 rounded">
              00:14:28 ACTIVE
            </span>
          </div>

          {/* Video Screen Container */}
          <div className="relative aspect-video bg-black rounded-b-xl overflow-hidden flex items-center justify-center group">
            <video
              ref={videoRef}
              preload="metadata"
              controls={isPlaying}
              loop
              muted={isMuted}
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full h-full object-contain"
            >
              <source src={getVideoSources("final-demo-video.mp4").cdn} type="video/mp4" />
              <source src={getVideoSources("final-demo-video.mp4").local} type="video/mp4" />
            </video>

            {/* Play Button Overlay when paused */}
            {!isPlaying && (
              <div
                onClick={togglePlay}
                className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer transition-opacity"
              >
                <div className="flex flex-col items-center gap-3">
                  <button
                    type="button"
                    className="w-16 h-16 rounded-2xl bg-brand-orange hover:bg-brand-burnt text-white flex items-center justify-center shadow-card hover:scale-105 transition-transform"
                    title="Play Interactive Demonstration"
                  >
                    <Play className="w-7 h-7 ml-1 fill-white" />
                  </button>
                  <span className="text-xs font-mono text-white font-medium">
                    Click to Play Full Demonstration Video
                  </span>
                </div>
              </div>
            )}

            {/* Bottom Overlay Pill when paused */}
            {!isPlaying && (
              <div className="absolute bottom-4 left-4 right-4 bg-brand-navy/90 backdrop-blur-md p-3 rounded-lg border border-white/10 flex items-center justify-between text-xs text-white">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-[11px]">Invisible to screen recorders: OBS, Zoom Capture, and WebRTC streams bypass overlay</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMute();
                  }}
                  className="p-1 rounded bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 text-[11px] font-mono shrink-0"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isMuted ? "Unmute" : "Mute"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
