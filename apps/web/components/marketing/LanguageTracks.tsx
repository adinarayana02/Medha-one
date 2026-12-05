"use client";

import React, { useState } from "react";
import { Code2, Terminal, Cpu, Database, Server, Layers, Sparkles } from "lucide-react";

export function LanguageTracks() {
  const tracks = [
    { id: "python", name: "Python", category: "Backend & ML", icon: Terminal },
    { id: "java", name: "Java", category: "Enterprise & Spring", icon: Server },
    { id: "cpp", name: "C++", category: "Low-Level & Quant", icon: Cpu },
    { id: "ts", name: "TypeScript", category: "Full-Stack & React", icon: Code2 },
    { id: "go", name: "Go (Golang)", category: "Distributed Systems", icon: Layers },
    { id: "sql", name: "PostgreSQL & SQL", category: "Data Engineering", icon: Database },
    { id: "sysdesign", name: "System Design", category: "High-Level Architecture", icon: Server },
    { id: "dsa", name: "Data Structures & Algos", category: "LeetCode & Competitive", icon: Cpu },
  ];

  const [selectedTrack, setSelectedTrack] = useState("python");

  return (
    <section className="py-16 md:py-20 bg-medha-bg text-center">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mx-auto space-y-3 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            Multi-Language Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Interview in <span className="text-brand-orange">your language</span> and stack.
          </h2>
          <p className="text-sm text-medha-secondary">
            Switch between languages with a single click. Instant compiler syntax validation and idioms tailored to each runtime.
          </p>
        </div>

        {/* Track Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-4xl mx-auto">
          {tracks.map((t) => {
            const Icon = t.icon;
            const isSelected = selectedTrack === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTrack(t.id)}
                className={`px-4 py-2 rounded-btn text-xs font-medium flex items-center gap-2 transition-all duration-150 border ${
                  isSelected
                    ? "bg-brand-navy text-white dark:bg-brand-orange dark:text-brand-navy border-brand-navy dark:border-brand-orange shadow-subtle font-semibold"
                    : "bg-medha-surface hover:bg-medha-surfaceSecondary text-medha-secondary hover:text-medha-text border-medha-border"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.name}</span>
                <span className="text-[10px] opacity-60 font-mono">({t.category.split(" ")[0]})</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
