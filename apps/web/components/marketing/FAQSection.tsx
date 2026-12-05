"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "Is Medha-One detectable on screen share or during video calls?",
      a: "No. Medha-One is built as an independent OS-level desktop overlay window using Electron. Because it operates outside the browser sandbox and uses hardware-accelerated window invisibility flags, meeting software (Zoom, Google Meet, Teams) and browser screen recorders capture only the shared application or monitor behind it.",
    },
    {
      q: "How does the desktop client connect to the web application?",
      a: "Both the desktop client and web portal connect to the exact same centralized backend API and Supabase database. You can generate a personal Desktop Sync Key in your Web Settings to link your account in seconds with zero configuration.",
    },
    {
      q: "What programming languages and frameworks are supported?",
      a: "Medha-One supports Python, Java, C++, TypeScript/JavaScript, Go (Golang), and SQL. For system design, it evaluates distributed architecture, microservices, caches, message queues, and database partitioning.",
    },
    {
      q: "How are payments handled in India and internationally?",
      a: "Payments are securely processed through Razorpay for Indian candidates (supporting UPI, Netbanking, Google Pay, PhonePe, and local credit/debit cards in INR) and Stripe for international candidates with 100% PCI-DSS Level 1 compliance.",
    },
    {
      q: "Can I practice behavioral questions using the STAR framework?",
      a: "Yes. Our AI speech engine transcribes spoken behavioral answers and analyzes them across Situation, Task, Action, and Result (STAR), providing scores on communication clarity, technical depth, and quantifiable outcome metrics.",
    },
    {
      q: "What is your refund policy?",
      a: "We offer a 7-day money-back guarantee on all starter and professional subscription plans. If Medha-One does not meet your technical interview preparation expectations, simply email billing@medha-one.com for an immediate full refund.",
    },
  ];

  return (
    <section id="faq" className="py-20 md:py-24 bg-medha-bg border-t border-medha-border">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <div className="text-center space-y-3 mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
            Frequently Asked Questions
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-medha-text font-heading tracking-tight">
            Common questions about <span className="text-brand-orange">Medha-One</span>.
          </h2>
          <p className="text-sm text-medha-secondary">
            Everything you need to know about our invisible desktop overlay, AI models, and subscriptions.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-medha-surface rounded-xl border border-medha-border shadow-subtle overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-heading font-bold text-sm text-medha-text hover:text-brand-orange transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-medha-muted shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-brand-orange" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 pt-1 text-xs text-medha-secondary leading-relaxed border-t border-medha-border/60">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
