import React from "react";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { ArrowLeft, FileText, CheckCircle2, Shield } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="pt-28 pb-24 min-h-screen bg-[#F8F7F4] dark:bg-[#0B1220] transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#667085] dark:text-[#AAB5C5] hover:text-[#101828] dark:hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="mb-10">
          <Badge variant="orange" className="mb-3">Terms of Agreement</Badge>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#101828] dark:text-white tracking-tight mb-3">
            Terms of Service
          </h1>
          <p className="text-xs font-mono text-[#667085] dark:text-[#AAB5C5]">Last Updated: November 2026 (Master Agreement)</p>
        </div>

        <div className="bg-white dark:bg-[#111C2E] rounded-2xl p-8 sm:p-12 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-8 text-sm text-[#667085] dark:text-[#AAB5C5] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#F47738]" />
              <span>1. Acceptance of Terms</span>
            </h2>
            <p>
              By accessing or using the Medha-One platform (website, web application, API, and desktop application), you agree to be bound by these Terms of Service and all applicable laws and regulations.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#F47738]" />
              <span>2. Permitted Use</span>
            </h2>
            <p>
              Medha-One is provided for educational, career preparation, and personal study purposes. Users agree not to use the service to commit academic fraud, violate company non-disclosure agreements (NDAs) by uploading proprietary unreleased code, or disrupt service availability.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white">3. Subscriptions & Billing</h2>
            <p>
              Paid subscription plans (Starter and Pro) renew automatically on a monthly or annual basis until canceled. Subscriptions can be canceled at any time prior to the renewal date via the dashboard billing settings.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>4. Service Availability & Limits</span>
            </h2>
            <p>
              We strive for 99.9% service uptime. However, AI model responses depend on third-party provider availability. We employ automated multi-tier routing and fallback providers to maximize continuous availability.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
