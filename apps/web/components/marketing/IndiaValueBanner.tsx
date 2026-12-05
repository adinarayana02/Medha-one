import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowRight, Zap, CreditCard } from "lucide-react";

export function IndiaValueBanner() {
  return (
    <section className="py-12 bg-medha-bg">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="bg-gradient-to-r from-amber-500/10 via-brand-orange/10 to-amber-500/10 border border-brand-orange/30 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-subtle">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center font-bold text-2xl shrink-0 border border-brand-orange/30">
              🇮🇳
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-orange font-mono">
                  India First Value Guarantee
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 font-bold px-2 py-0.5 rounded">
                  Zero Forex Fees
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-medha-text font-heading">
                Transparent INR (₹) Pricing with Instant UPI & Netbanking
              </h3>
              <p className="text-xs sm:text-sm text-medha-secondary max-w-2xl leading-relaxed">
                Enjoy world-class Claude 3.5 and GPT-4o interview intelligence without international conversion penalties. Direct Razorpay integration with Google Pay, PhonePe, Paytm, and all Indian debit/credit cards.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/pricing"
              className="h-11 px-5 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-xs font-semibold inline-flex items-center gap-2 shadow-subtle transition-all"
            >
              <span>View Indian Plans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
