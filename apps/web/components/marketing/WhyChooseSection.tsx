import React from "react";
import { Monitor, Zap, Shield, Laptop, Cpu, CheckCircle2 } from "lucide-react";

export function WhyChooseSection() {
  const reasons = [
    {
      title: "Completely Invisible on Screen Share",
      desc: "Medha-One utilizes an OS-level transparent overlay that bypasses screen capture protocols on Zoom, Google Meet, and Microsoft Teams.",
      icon: Monitor,
    },
    {
      title: "Sub-350ms Real-Time Speech Processing",
      desc: "Low-latency Whisper models transcribe question audio in real-time without awkward pauses or delay during your live call.",
      icon: Zap,
    },
    {
      title: "Zero Model Training on Candidate Code",
      desc: "Your interview answers, code, and resumes are strictly private and never used to train public foundational AI models.",
      icon: Shield,
    },
    {
      title: "Shared Web & Desktop Entitlement",
      desc: "One single account synchronizes seamlessly across our native Electron desktop client and browser workspace via Supabase.",
      icon: Laptop,
    },
    {
      title: "Multi-Tier Foundational AI Models",
      desc: "Route technical questions through Claude 3.5 Sonnet, GPT-4o, or Gemini 1.5 Pro based on algorithmic precision needs.",
      icon: Cpu,
    },
    {
      title: "9 Specialized Engineering Tracks",
      desc: "Comprehensive question databases for Backend, System Design, ML, Frontend, Data Engineering, and Behavioral STAR rounds.",
      icon: CheckCircle2,
    },
  ];

  return (
    <section className="py-20 md:py-24 bg-medha-surface border-t border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            The Medha-One Advantage
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Why job seekers choose <span className="text-brand-orange">Medha-One</span>.
          </h2>
          <p className="text-sm text-medha-secondary">
            Engineered from first principles for software developers who value speed, privacy, and realistic preparation.
          </p>
        </div>

        {/* 6 Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((r, i) => {
            const Icon = r.icon;
            return (
              <div
                key={i}
                className="bg-medha-bg p-7 rounded-xl border border-medha-border shadow-subtle flex flex-col justify-between space-y-4 hover:border-brand-orange/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 border border-brand-orange/20">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-medha-text font-heading mb-1.5">{r.title}</h3>
                  <p className="text-xs text-medha-secondary leading-relaxed">{r.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
