"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { billingService } from "@/services/billing.service";
import { Check, X, Shield, ArrowRight, Zap, HelpCircle } from "lucide-react";

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [liveRates, setLiveRates] = useState<Record<string, { m: number; a: number; credits: number }>>({});

  useEffect(() => {
    billingService
      .getPlans()
      .then((res) => {
        const map: Record<string, { m: number; a: number; credits: number }> = {};
        for (const p of res.plans || []) {
          map[p.slug] = { m: p.price_monthly_inr, a: p.price_annual_inr, credits: p.credits };
        }
        setLiveRates(map);
      })
      .catch(() => {});
  }, []);

  const starterMonthly = liveRates.starter ? `₹${liveRates.starter.m.toLocaleString()}` : "₹1,499";
  const starterAnnual = liveRates.starter ? `₹${liveRates.starter.a.toLocaleString()}` : "₹1,199";
  const proMonthly = liveRates.pro ? `₹${liveRates.pro.m.toLocaleString()}` : "₹3,999";
  const proAnnual = liveRates.pro ? `₹${liveRates.pro.a.toLocaleString()}` : "₹3,199";

  const plans = [
    {
      name: "Free Community",
      badge: "Forever Free",
      description: "Foundational technical preparation for students and early developers.",
      priceMonthly: "₹0",
      priceAnnual: "₹0",
      subtext: "Free forever • No credit card required",
      popular: false,
      cta: "Get Started Free",
      ctaLink: "/register",
      variant: "secondary" as const,
      features: [
        "5 AI mock interview sessions per month",
        "Foundational DSA & General tracks",
        "3 algorithmic breakdowns per day",
        "Basic STAR response scoring",
        "Standard community forum access",
      ],
      notIncluded: [
        "Specialized System Design tracks",
        "Resume ATS keyword parser",
        "Electron desktop app sync",
        "Dedicated model routing",
      ],
    },
    {
      name: "Starter Engineer",
      badge: "Most Popular",
      description: "Dedicated preparation for candidates targeting active job search cycles.",
      priceMonthly: starterMonthly,
      priceAnnual: starterAnnual,
      subtext: billingCycle === "annual" ? "Billed annually (save 20%)" : "Billed monthly • Cancel anytime",
      popular: true,
      cta: "Upgrade to Starter",
      ctaLink: "/register?plan=starter",
      variant: "primary" as const,
      features: [
        "100 AI interview sessions per month",
        "All 9 specialized interview tracks",
        "Deep Big-O algorithmic deconstruction",
        "Multi-language interactive IDE sandbox",
        "Resume ATS keyword intelligence",
        "Electron desktop application sync",
      ],
      notIncluded: [
        "Unlimited sessions",
        "Staff & Principal level system design tracks",
      ],
    },
    {
      name: "Professional Career",
      badge: "Enterprise Grade",
      description: "Unlimited high-frequency preparation for senior engineers and leads.",
      priceMonthly: proMonthly,
      priceAnnual: proAnnual,
      subtext: billingCycle === "annual" ? "Billed annually (save 20%)" : "Billed monthly • Cancel anytime",
      popular: false,
      cta: "Upgrade to Professional",
      ctaLink: "/register?plan=pro",
      variant: "secondary" as const,
      features: [
        "Unlimited AI mock interviews & coding tests",
        "Staff & Principal level system design tracks",
        "Priority OpenRouter Claude 3.5 Sonnet engine",
        "Unlimited resume targeted analyses",
        "Dedicated mentor review office hours",
        "Cross-platform desktop & cloud sync",
      ],
      notIncluded: [],
    },
  ];

  return (
    <div className="pt-28 pb-24 bg-medha-bg text-medha-text min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <Badge variant="orange" size="md">
            Transparent Pricing
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-medha-text font-heading tracking-tight">
            Predictable plans. Built for growth.
          </h1>
          <p className="text-base text-medha-secondary max-w-xl mx-auto leading-relaxed">
            Invest in your technical readiness with straightforward pricing. All plans include shared cloud access and desktop parity.
          </p>

          {/* Billing Switcher */}
          <div className="pt-4 flex items-center justify-center">
            <div className="inline-flex items-center p-1 rounded-btn bg-medha-surface border border-medha-border shadow-subtle">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-4 py-2 text-xs font-semibold rounded-btn transition-colors ${
                  billingCycle === "monthly"
                    ? "bg-brand-navy text-white dark:bg-brand-orange dark:text-brand-navy shadow-subtle"
                    : "text-medha-secondary hover:text-medha-text"
                }`}
              >
                Monthly billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`px-4 py-2 text-xs font-semibold rounded-btn transition-colors flex items-center gap-1.5 ${
                  billingCycle === "annual"
                    ? "bg-brand-navy text-white dark:bg-brand-orange dark:text-brand-navy shadow-subtle"
                    : "text-medha-secondary hover:text-medha-text"
                }`}
              >
                <span>Annual billing</span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.2 rounded">
                  Save 20%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch mb-20">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-card p-8 flex flex-col justify-between transition-all duration-200 relative ${
                plan.popular
                  ? "bg-medha-surface border-2 border-brand-orange shadow-card ring-1 ring-brand-orange/20"
                  : "bg-medha-surface border border-medha-border shadow-subtle hover:border-medha-borderStrong"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-brand-orange text-white text-[11px] font-bold uppercase tracking-wider px-3.5 py-0.5 rounded-md shadow-subtle">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div>
                <div className="space-y-1 mb-5">
                  <h3 className="text-xl font-bold text-medha-text font-heading">{plan.name}</h3>
                  <p className="text-xs text-medha-secondary leading-relaxed">{plan.description}</p>
                </div>

                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-4xl font-extrabold text-medha-text font-heading">
                    {billingCycle === "monthly" ? plan.priceMonthly : plan.priceAnnual}
                  </span>
                  <span className="text-xs text-medha-secondary font-medium">/ month</span>
                </div>
                <p className="text-[11px] text-medha-muted mb-6">{plan.subtext}</p>

                <div className="pt-6 border-t border-medha-border space-y-3 mb-8">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-medha-muted">Included Features</p>
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-medha-text">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{feat}</span>
                    </div>
                  ))}
                  {plan.notIncluded.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-medha-muted line-through opacity-60">
                      <X className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Link href={plan.ctaLink} className="w-full">
                <Button variant={plan.variant} size="md" className="w-full">
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        {/* Security & Guarantee Note */}
        <div className="p-6 rounded-card bg-medha-surfaceSecondary border border-medha-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-medha-secondary max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-brand-orange shrink-0" />
            <p>
              Payments processed securely via Razorpay (India) & Stripe (Global). Encrypted with PCI-DSS Level 1 compliance.
            </p>
          </div>
          <Link href="/contact" className="font-semibold text-brand-orange hover:text-brand-burnt shrink-0">
            Enterprise Inquiries &rarr;
          </Link>
        </div>

      </div>
    </div>
  );
}
