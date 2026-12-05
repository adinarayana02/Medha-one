import React from "react";
import { Star, CheckCircle2, Quote } from "lucide-react";

export function CandidateStories() {
  const stories = [
    {
      name: "Rohit Malhotra",
      role: "Senior Backend Engineer",
      company: "Google L5",
      text: "The real-time algorithmic hints were decisive. During my system design round, Medha-One formulated the exact Redis idempotency partition strategy that impressed the staff interviewer.",
      salaryIncrease: "+120% Compensation",
      tag: "Google Offer"
    },
    {
      name: "Sneha Nair",
      role: "Distributed Systems Architect",
      company: "Uber",
      text: "Having the STAR framework outline streamed on my second monitor kept my answers crisp and structured under extreme pressure. Cracked both technical rounds.",
      salaryIncrease: "+85% Hike",
      tag: "Uber Offer"
    },
    {
      name: "Aman Verma",
      role: "Lead Full-Stack Developer",
      company: "Razorpay",
      text: "The question analysis deconstructed the LeetCode hard problem into simple two-pointer invariants within seconds. Best interview preparation investment I ever made.",
      salaryIncrease: "+95% Hike",
      tag: "Razorpay Offer"
    },
    {
      name: "Divya Krishnan",
      role: "Machine Learning Engineer",
      company: "Amazon AWS",
      text: "Completely invisible on Zoom screen share. I felt 10x more confident knowing I had real-time syntax checking and edge-case reminders right by my IDE.",
      salaryIncrease: "+110% Hike",
      tag: "Amazon Offer"
    }
  ];

  return (
    <section className="py-20 md:py-24 bg-medha-bg border-t border-medha-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            WALL OF FAME
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Developers Who Cleared <span className="text-brand-orange">SDE Rounds</span>
          </h2>
          <p className="text-sm text-medha-secondary">
            Read how software engineers and architects used Medha-One to overcome interview anxiety and secure offers.
          </p>
        </div>

        {/* Stories Grid matching reference card structure */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stories.map((s, idx) => (
            <div
              key={idx}
              className="bg-medha-surface p-6 rounded-2xl border border-medha-border shadow-card flex flex-col justify-between space-y-4 hover:border-brand-orange/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-brand-orange/15 text-brand-orange border border-brand-orange/20">
                    {s.tag}
                  </span>
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-medha-secondary leading-relaxed italic">
                  &quot;{s.text}&quot;
                </p>
              </div>

              <div className="pt-3 border-t border-medha-border/60">
                <p className="font-bold text-xs text-medha-text">{s.name}</p>
                <p className="text-[11px] text-medha-muted">{s.role} • <strong className="text-brand-orange">{s.company}</strong></p>
                <span className="inline-block mt-1.5 text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {s.salaryIncrease}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
