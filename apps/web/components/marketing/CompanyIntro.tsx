import React from "react";
import { ShieldCheck, Cpu, Terminal, Compass } from "lucide-react";

export function CompanyIntro() {
  const pillars = [
    {
      icon: Cpu,
      title: "Intelligent Reasoning",
      desc: "Moving beyond superficial answers with multi-stage reasoning models configured for technical depth, distributed systems, and real-world trade-offs.",
    },
    {
      icon: Terminal,
      title: "Engineering-First",
      desc: "Designed specifically for software engineers, systems architects, and technical leaders who value rigor, code execution, and algorithmic correctness.",
    },
    {
      icon: ShieldCheck,
      title: "Deterministic & Private",
      desc: "Zero data leakage and private session state. All inference credentials stay protected on secure backend infrastructure.",
    },
    {
      icon: Compass,
      title: "Human-Centered",
      desc: "Empowering developers to think with greater clarity, communicate complex architectures systematically, and realize their career potential.",
    },
  ];

  return (
    <section id="solutions" className="py-20 md:py-28 bg-medha-surface border-y border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">
            Company Introduction
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-medha-text font-heading tracking-tight leading-tight">
            Technology built for depth, <br className="hidden sm:inline" />not superficial conversation.
          </h2>
          <p className="text-base text-medha-secondary leading-relaxed pt-1">
            MEDHA-ONE was founded on a simple conviction: preparing for high-stakes technical careers requires software engineered with the same rigor, elegance, and reliability as production distributed systems.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-6 rounded-card bg-medha-bg border border-medha-border hover:border-brand-orange/40 transition-colors duration-200 space-y-3"
              >
                <div className="w-10 h-10 rounded-btn bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-medha-text font-heading">
                  {pillar.title}
                </h3>
                <p className="text-xs text-medha-secondary leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
