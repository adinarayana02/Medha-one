import React from "react";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { ArrowLeft, RefreshCw, CreditCard, Clock } from "lucide-react";

export default function RefundPage() {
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
          <Badge variant="orange" className="mb-3">Billing & Returns</Badge>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#101828] dark:text-white tracking-tight mb-3">
            Refunds &amp; Cancellation Policy
          </h1>
          <p className="text-xs font-mono text-[#667085] dark:text-[#AAB5C5]">Last Updated: November 2026 (7-Day Policy)</p>
        </div>

        <div className="bg-white dark:bg-[#111C2E] rounded-2xl p-8 sm:p-12 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-8 text-sm text-[#667085] dark:text-[#AAB5C5] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-[#F47738]" />
              <span>1. 7-Day Money-Back Guarantee</span>
            </h2>
            <p>
              We want you to be completely confident in Medha-One. If you subscribe to any paid plan (Starter or Pro) and feel the platform does not meet your technical interview preparation expectations, you are entitled to a full refund within 7 days of your initial purchase date, no questions asked.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#F47738]" />
              <span>2. How to Request a Refund</span>
            </h2>
            <p>
              To initiate a refund, simply email <a href="mailto:billing@medha-one.com" className="text-[#F47738] underline hover:text-[#D9571E]">billing@medha-one.com</a> from the email address registered with your Medha-One account with your order identifier. Our billing team processes refund requests within 2 business days.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#F47738]" />
              <span>3. Processing Time</span>
            </h2>
            <p>
              Once approved, refunds are credited back to the original payment method (Razorpay UPI, Debit Card, Netbanking, or Stripe) within 5 to 7 business days, depending on your banking institution.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
