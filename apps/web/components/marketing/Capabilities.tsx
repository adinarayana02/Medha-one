import React from "react";
import { CheckCircle2, Cpu, Globe, Server, Code, Zap } from "lucide-react";

export function Capabilities() {
  const capabilities = [
    {
      category: "Specialized Tracks",
      title: "9 Professional Interview Disciplines",
      items: [
        "Distributed System Design & Microservices",
        "Data Structures & Algorithmic Optimization",
        "Backend Concurrency & Idempotency",
        "Python, Java & SQL Relational Architecture",
        "STAR Behavioral & Engineering Leadership",
      ],
    },
    {
      category: "Runtime & Execution",
      title: "Multi-Language Sandboxed Runner",
      items: [
        "Python 3.12, JavaScript ES2024, TypeScript 5",
        "Java 21 Enterprise Object Models",
        "PostgreSQL Relational Schema Queries",
        "Asynchronous test-case comparison runner",
        "Memory profiling and bounds detection",
      ],
    },
    {
      category: "Foundation & Security",
      title: "Enterprise Cloud Infrastructure",
      items: [
        "Supabase PostgreSQL + JWT Authentication",
        "OpenRouter Multi-Tier AI Gateway",
        "Razorpay Verified Payment Webhooks",
        "Electron Desktop App Token Synchronization",
        "Zero-knowledge server-side key management",
      ],
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-medha-bg">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl space-y-3 mb-16">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">
            Technology Capabilities
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-medha-text font-heading tracking-tight leading-tight">
            Verifiable capabilities, <br className="hidden sm:inline" />rigorously architected.
          </h2>
          <p className="text-base text-medha-secondary leading-relaxed pt-1">
            Built from the ground up on production-grade infrastructure, designed to scale seamlessly from individual developers to enterprise engineering cohorts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {capabilities.map((cap) => (
            <div
              key={cap.title}
              className="p-8 rounded-card bg-medha-surface border border-medha-border shadow-subtle space-y-5 flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-orange block mb-2">
                  {cap.category}
                </span>
                <h3 className="text-lg font-bold text-medha-text font-heading">
                  {cap.title}
                </h3>
                <div className="space-y-3 pt-6 border-t border-medha-border/60 mt-4">
                  {cap.items.map((item, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-medha-secondary">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
