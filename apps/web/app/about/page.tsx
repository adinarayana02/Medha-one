"use client";

import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Compass, Target, ShieldCheck, Layers, ArrowRight, Mail } from "lucide-react";

export default function AboutPage() {
  const principles = [
    {
      num: "01",
      title: "Structure Over Rote Memorization",
      desc: "True technical excellence isn't memorizing solutions; it is internalizing invariant patterns, architectural trade-offs, and first-principles problem decomposition.",
    },
    {
      num: "02",
      title: "Radical Engineering Privacy",
      desc: "Candidate data, proprietary interview responses, and code submissions are private. We never sell user data or train public consumer models on private sessions.",
    },
    {
      num: "03",
      title: "Spoken Architectural Articulation",
      desc: "Engineering leadership demands the ability to communicate trade-offs crisply aloud. We bridge the critical gap between coding ability and verbal delivery.",
    },
    {
      num: "04",
      title: "Accessible High-Standard Intelligence",
      desc: "Elite engineering mentorship shouldn't be restricted to exclusive Silicon Valley networks. We make world-class technical intelligence globally accessible.",
    },
  ];

  return (
    <div className="pt-28 pb-24 bg-medha-bg text-medha-text min-h-screen">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <Badge variant="orange" size="md">
            Our Mission & Identity
          </Badge>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-medha-text font-heading tracking-tight leading-tight">
            Building intelligent technology for a <span className="text-brand-orange">better tomorrow</span>.
          </h1>
          <p className="text-base sm:text-lg text-medha-secondary leading-relaxed pt-1">
            Rooted in the Sanskrit word <em>&ldquo;Medha&rdquo;</em> (intelligence, wisdom, and deep learning), MEDHA-ONE engineers software platforms that empower developers and technical teams to achieve lasting mastery.
          </p>
        </div>

        {/* Narrative Section */}
        <div className="p-8 sm:p-12 rounded-card bg-medha-surface border border-medha-border shadow-subtle mb-16 space-y-6">
          <h2 className="text-2xl font-bold text-medha-text font-heading">
            The MEDHA-ONE Perspective
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-medha-secondary leading-relaxed">
            <p>
              Modern software development moves quickly, yet the mechanisms through which engineers prepare for technical interviews, architect distributed systems, and communicate their achievements remain fragmented and high-friction.
            </p>
            <p>
              We built MEDHA-ONE to replace superficial AI chat toys with an integrated suite of precision tools: real-time voice & STAR interview simulation, rigorous algorithmic deconstruction, isolated multi-language code sandboxes, and deep resume intelligence.
            </p>
            <p>
              Every surface of our application is designed to reflect the standards of world-class software teams: fast, deterministic, aesthetically restrained, and dependable under pressure.
            </p>
          </div>
        </div>

        {/* Core Principles */}
        <div className="mb-20 space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Our Foundations</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-medha-text font-heading tracking-tight mt-1">
              Guiding Engineering Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {principles.map((p) => (
              <div
                key={p.num}
                className="p-7 rounded-card bg-medha-surface border border-medha-border shadow-subtle space-y-3"
              >
                <span className="font-mono text-xs font-bold text-brand-orange tracking-wider">
                  PRINCIPLE_{p.num}
                </span>
                <h3 className="text-base font-bold text-medha-text font-heading">{p.title}</h3>
                <p className="text-xs text-medha-secondary leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="p-8 sm:p-10 rounded-card bg-medha-surfaceSecondary border border-medha-border flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-medha-text font-heading">
              Ready to experience MEDHA-ONE?
            </h3>
            <p className="text-xs text-medha-secondary">
              Explore our technical interview simulation and algorithmic practice workspaces.
            </p>
          </div>

          <div className="flex gap-3 shrink-0">
            <Link href="/register">
              <Button variant="primary" size="md">
                Get started free
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary" size="md">
                Contact team
              </Button>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
