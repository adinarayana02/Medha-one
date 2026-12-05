import React from "react";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { ArrowLeft, Zap, Download, Clock, HelpCircle } from "lucide-react";

export default function DeliveryPolicyPage() {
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
          <Badge variant="orange" className="mb-3">Digital Fulfillment</Badge>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#101828] dark:text-white tracking-tight mb-3">
            Delivery Policy
          </h1>
          <p className="text-xs font-mono text-[#667085] dark:text-[#AAB5C5]">
            Digital SaaS &amp; Desktop Software Fulfillment
          </p>
        </div>

        <div className="bg-white dark:bg-[#111C2E] rounded-2xl p-8 sm:p-12 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-8 text-sm text-[#667085] dark:text-[#AAB5C5] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#F47738]" />
              <span>1. Instant Digital Access</span>
            </h2>
            <p>
              Medha-One is a 100% digital software and cloud platform. No physical goods or printed materials are shipped. Immediately after account creation or subscription upgrade confirmation, your workspace access and AI credits are provisioned electronically to your account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <Download className="w-5 h-5 text-[#F47738]" />
              <span>2. Desktop Client &amp; Account Sync</span>
            </h2>
            <p>
              The Medha-One desktop application installer is delivered via direct digital download from our <Link href="/download" className="text-[#F47738] underline hover:text-[#D9571E]">Download</Link> endpoint. Once installed, you can connect the desktop client to your cloud subscription using your desktop sync key inside <Link href="/app/settings" className="text-[#F47738] underline hover:text-[#D9571E]">Account Settings</Link>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#F47738]" />
              <span>3. Confirmation &amp; Provisioning Time</span>
            </h2>
            <p>
              Web workspace entitlements and credit balances typically update immediately upon payment verification. If a payment gateway callback is delayed, synchronization completes once the transaction confirmation is received.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#F47738]" />
              <span>4. Delivery Support</span>
            </h2>
            <p>
              If you experience any delay in accessing your paid credits or downloading the desktop client, reach out via our <Link href="/contact" className="text-[#F47738] underline hover:text-[#D9571E]">Contact page</Link> or email <a href="mailto:billing@medha-one.com" className="text-[#F47738] underline hover:text-[#D9571E]">billing@medha-one.com</a> with your registered email address and order reference.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
