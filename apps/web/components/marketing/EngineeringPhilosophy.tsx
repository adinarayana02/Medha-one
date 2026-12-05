import React from "react";
import { GitBranch, Box, Lock, SlidersHorizontal, Terminal, Activity } from "lucide-react";

export function EngineeringPhilosophy() {
  const tenets = [
    {
      num: "01",
      title: "Deterministic Ground Truth",
      desc: "In technical interviews, ambiguity is dangerous. We enforce mathematical correctness in asymptotic complexity calculations and algorithmic proof structures.",
    },
    {
      num: "02",
      title: "Architectural Symmetry",
      desc: "Our web application, FastAPI backend, and Electron desktop client share identical API contracts and database states. Zero business logic is duplicated.",
    },
    {
      num: "03",
      title: "Privacy by Construction",
      desc: "User code submissions and audio mock sessions are encrypted at rest. Proprietary AI keys remain strictly isolated on backend infrastructure.",
    },
    {
      num: "04",
      title: "Sub-Second Latency",
      desc: "Every interaction is engineered for speed: from instant code test execution to real-time speech token streaming under 400ms.",
    },
  ];

  return (
    <section id="developers" className="py-20 md:py-28 bg-medha-surface border-y border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl space-y-3 mb-16">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">
            Engineering Philosophy
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-medha-text font-heading tracking-tight leading-tight">
            Crafted with the discipline of <br className="hidden sm:inline" />production software systems.
          </h2>
          <p className="text-base text-medha-secondary leading-relaxed pt-1">
            We don’t treat AI as a decorative novelty. We treat it as an analytical engine that must meet the rigorous engineering standards of modern technology companies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {tenets.map((tenet) => (
            <div
              key={tenet.num}
              className="p-8 rounded-card bg-medha-bg border border-medha-border hover:border-brand-orange/40 transition-colors duration-200 space-y-4"
            >
              <span className="font-mono text-xs font-bold text-brand-orange tracking-wider">
                RULE_{tenet.num}
              </span>
              <h3 className="text-xl font-bold text-medha-text font-heading">
                {tenet.title}
              </h3>
              <p className="text-sm text-medha-secondary leading-relaxed">
                {tenet.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
