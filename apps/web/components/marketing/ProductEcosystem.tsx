"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mic, SearchCode, Code2, FileText, ArrowRight, Layers, Check } from "lucide-react";

export function ProductEcosystem() {
  const products = [
    {
      id: "interview",
      name: "Medha Interview",
      tagline: "Live Technical & Behavioral Simulation",
      desc: "Simulate rigorous interview rounds across 9 specialized engineering tracks with audio-visual recording, speech pacing metrics, and automated STAR framework deconstruction.",
      icon: Mic,
      features: [
        "9 tracks: Backend, System Design, DSA, ML Systems, HR",
        "Adaptive difficulty from Junior to Staff/Principal",
        "STAR evaluation: Clarity, Depth, and Exemplary comparison",
      ],
      href: "/app/interview",
    },
    {
      id: "analyzer",
      name: "Medha Analyzer",
      tagline: "Deep Algorithmic Deconstruction",
      desc: "Transform any complex LeetCode, HackerRank, or distributed systems problem into optimal time/space invariants, edge case checklists, and clean reference implementations.",
      icon: SearchCode,
      features: [
        "Pattern detection across dynamic programming, trees, and graphs",
        "Strict Big-O mathematical complexity validation",
        "Brute force vs. optimal approach side-by-side matrices",
      ],
      href: "/app/analyze",
    },
    {
      id: "code",
      name: "Medha Code",
      tagline: "Multi-Language Interactive Sandbox",
      desc: "Write, test, and validate algorithms across Python, JavaScript, TypeScript, Java, and SQL against test cases with live execution benchmarks and AI code inspection.",
      icon: Code2,
      features: [
        "Sub-10ms test case execution runtime feedback",
        "Idiomatic code style & clean architecture suggestions",
        "Memory allocation and concurrency safety warnings",
      ],
      href: "/app/coding",
    },
    {
      id: "resume",
      name: "Medha Resume ATS",
      tagline: "Targeted Candidate Intelligence",
      desc: "Extract key engineering proficiencies, calculate ATS match percentages against target specifications, and generate high-probability questions directly from your project history.",
      icon: FileText,
      features: [
        "Semantic role matching against senior & staff job profiles",
        "Identifies missing high-impact technical keywords",
        "Instant one-click practice question generator",
      ],
      href: "/app/resume",
    },
  ];

  const [activeId, setActiveId] = useState("interview");
  const activeProduct = products.find((p) => p.id === activeId) || products[0];
  const Icon = activeProduct.icon;

  return (
    <section id="products" className="py-20 md:py-28 bg-medha-bg">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">
              Product Ecosystem
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-medha-text font-heading tracking-tight">
              An integrated suite for technical mastery.
            </h2>
            <p className="text-base text-medha-secondary">
              Each module is crafted as a standalone precision tool, interconnected through unified user identity and shared telemetry.
            </p>
          </div>

          <Link
            href="/app"
            className="text-sm font-semibold text-brand-orange hover:text-brand-burnt flex items-center gap-1.5 transition-colors self-start md:self-auto"
          >
            <span>Launch entire platform</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Tab Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {products.map((p) => {
            const PIcon = p.icon;
            const isSelected = p.id === activeId;
            return (
              <button
                key={p.id}
                onClick={() => setActiveId(p.id)}
                className={`p-4 rounded-card border text-left transition-all duration-150 flex items-center gap-3 ${
                  isSelected
                    ? "bg-medha-surface border-brand-orange shadow-card ring-1 ring-brand-orange/20"
                    : "bg-medha-surface/60 hover:bg-medha-surface border-medha-border text-medha-secondary"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-btn flex items-center justify-center shrink-0 ${
                    isSelected ? "bg-brand-orange text-white" : "bg-medha-surfaceSecondary text-medha-muted"
                  }`}
                >
                  <PIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-bold truncate ${isSelected ? "text-medha-text" : "text-medha-secondary"}`}>
                    {p.name}
                  </p>
                  <p className="text-[11px] text-medha-muted truncate">{p.tagline.split(" ")[0]} Module</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Featured Showcase Card */}
        <div className="bg-medha-surface border border-medha-border rounded-xl p-8 lg:p-12 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-brand-orange/10 text-brand-orange text-xs font-semibold">
              <Icon className="w-3.5 h-3.5" />
              <span>{activeProduct.tagline}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-medha-text font-heading tracking-tight">
              {activeProduct.name}
            </h3>

            <p className="text-sm sm:text-base text-medha-secondary leading-relaxed">
              {activeProduct.desc}
            </p>

            <div className="space-y-3 pt-2">
              {activeProduct.features.map((feat, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-medha-text font-medium">
                  <span className="w-5 h-5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </span>
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <Link
                href={activeProduct.href}
                className="h-11 px-5 rounded-btn bg-brand-navy hover:bg-medha-surfaceSecondary dark:bg-brand-orange dark:hover:bg-brand-burnt text-white dark:text-brand-navy text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Launch {activeProduct.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-medha-bg p-6 rounded-card border border-medha-border space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-medha-border">
              <span className="text-xs font-mono text-medha-muted">MODULE TELEMETRY</span>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
                Operational
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-medha-border/60">
                <span className="text-medha-secondary">Engine Target</span>
                <span className="font-mono font-semibold text-medha-text">OpenRouter / Claude 3.5</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-medha-border/60">
                <span className="text-medha-secondary">Sync Status</span>
                <span className="font-mono font-semibold text-medha-text">Supabase Cloud + Electron</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-medha-border/60">
                <span className="text-medha-secondary">Evaluation Time</span>
                <span className="font-mono font-semibold text-emerald-600">&lt; 450ms</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-medha-secondary">Session Encryption</span>
                <span className="font-mono font-semibold text-medha-text">AES-256 + TLS 1.3</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
