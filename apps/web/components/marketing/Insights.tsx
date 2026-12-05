import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, FileCode2, Terminal } from "lucide-react";

export function Insights() {
  const articles = [
    {
      tag: "System Design",
      readTime: "8 min read",
      title: "Architecting Idempotency Keys in Distributed Payment Gateways",
      desc: "A deep dive into distributed locks with Redis, SHA-256 state hashing, and handling network retry storms without duplicate customer charges.",
      date: "Nov 2026",
    },
    {
      tag: "Algorithmic Analysis",
      readTime: "6 min read",
      title: "Why Invariant State Lookup Replaces Nested Iterations",
      desc: "Deconstructing prefix sums, hash maps, and monotonic queues to achieve optimal O(N) linear runtime on complex algorithmic challenges.",
      date: "Nov 2026",
    },
    {
      tag: "Behavioral Engineering",
      readTime: "5 min read",
      title: "The Senior STAR Framework: Turning Architecture Disagreements into Impact",
      desc: "How staff and principal candidates articulate technical pushback constructively using data, modular boundaries, and measurable outcomes.",
      date: "Nov 2026",
    },
  ];

  return (
    <section id="resources" className="py-20 md:py-28 bg-medha-surface border-t border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">
              Insights & Resources
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-medha-text font-heading tracking-tight">
              Engineering intelligence, published.
            </h2>
            <p className="text-base text-medha-secondary">
              Technical whitepapers, algorithmic breakdowns, and systems design architectural guides curated by senior engineering contributors.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((art) => (
            <div
              key={art.title}
              className="p-7 rounded-card bg-medha-bg border border-medha-border hover:border-brand-orange/40 transition-colors duration-200 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-brand-orange uppercase tracking-wider text-[11px]">
                    {art.tag}
                  </span>
                  <span className="text-medha-muted">{art.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-medha-text font-heading leading-snug">
                  {art.title}
                </h3>
                <p className="text-xs text-medha-secondary leading-relaxed">
                  {art.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-medha-border/60 flex items-center justify-between text-xs font-semibold text-medha-text">
                <span className="text-medha-muted">{art.date}</span>
                <Link href="/about" className="text-brand-orange hover:text-brand-burnt flex items-center gap-1">
                  <span>Read paper</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
