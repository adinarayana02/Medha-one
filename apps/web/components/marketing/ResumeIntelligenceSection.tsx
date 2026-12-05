import React from "react";
import Link from "next/link";
import { FileText, ArrowRight, CheckCircle2, TrendingUp, Sparkles, AlertCircle } from "lucide-react";

export function ResumeIntelligenceSection() {
  return (
    <section id="resume-intelligence" className="py-20 md:py-24 bg-medha-bg border-t border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            Resume ATS Intelligence
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Jobs <span className="text-brand-orange">matched</span> to your resume.
          </h2>
          <p className="text-sm text-medha-secondary">
            Scan your engineering resume against target company job descriptions. Extract missing competencies and practice the exact questions recruiters will ask.
          </p>
        </div>

        {/* Resume Match Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-medha-surface p-8 sm:p-12 rounded-2xl border border-medha-border shadow-card max-w-5xl mx-auto">
          {/* Left Text */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-brand-orange/10 text-brand-orange text-xs font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>ATS Score Benchmark: 94%</span>
            </div>

            <h3 className="text-2xl font-bold text-medha-text font-heading leading-snug">
              Eliminate Resume Keyword Drop-Offs Before You Apply
            </h3>

            <p className="text-xs sm:text-sm text-medha-secondary leading-relaxed">
              Applicant Tracking Systems (Taleo, Greenhouse, Workday) reject up to 75% of resumes due to unparsed terminology. Medha-One aligns your technical experience with industry standards.
            </p>

            <ul className="space-y-2.5 text-xs text-medha-text font-medium">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Extracts 40+ engineering keywords from target job spec</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Generates mock interview questions based on your projects</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>100% human-readable PDF export with zero parsing errors</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                href="/app/resume"
                className="h-10 px-5 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-xs font-semibold inline-flex items-center gap-2 shadow-subtle transition-colors"
              >
                <span>Upload Resume for Scan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Visual Match Preview */}
          <div className="lg:col-span-6 bg-medha-bg p-6 rounded-xl border border-medha-border space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-medha-border">
              <span className="text-medha-text font-bold text-xs">Target: Google L5 Software Engineer</span>
              <span className="text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
                94% Match
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[11px] text-medha-secondary">
                <span>Distributed Systems & Concurrency</span>
                <span className="text-emerald-600 font-bold">100% Matched</span>
              </div>
              <div className="flex justify-between text-[11px] text-medha-secondary">
                <span>Redis & Kafka Event Streaming</span>
                <span className="text-emerald-600 font-bold">95% Matched</span>
              </div>
              <div className="flex justify-between text-[11px] text-medha-secondary">
                <span>Kubernetes & Cloud Infrastructure</span>
                <span className="text-amber-500 font-bold">88% Partial</span>
              </div>
            </div>

            <div className="p-3 bg-brand-orange/10 rounded border border-brand-orange/20 text-[11px] text-medha-text font-sans">
              <p className="font-bold text-brand-orange mb-1">Recommended Action:</p>
              <p className="text-xs text-medha-secondary">
                Add metrics on QPS throughput for your payment API project to score above 98% for Staff level rounds.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
