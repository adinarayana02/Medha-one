import React from "react";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, CheckCircle2 } from "lucide-react";

export default function PrivacyPage() {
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
          <Badge variant="orange" className="mb-3">Legal & Compliance</Badge>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#101828] dark:text-white tracking-tight mb-3">
            Privacy Policy
          </h1>
          <p className="text-xs font-mono text-[#667085] dark:text-[#AAB5C5]">Last Updated: November 2026 (v2.4 Compliant)</p>
        </div>

        <div className="bg-white dark:bg-[#111C2E] rounded-2xl p-8 sm:p-12 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-8 text-sm text-[#667085] dark:text-[#AAB5C5] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#F47738]" />
              <span>1. Commitment to Candidate Privacy</span>
            </h2>
            <p>
              Medha-One (&ldquo;Medha&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is committed to protecting your privacy. This policy outlines how we collect, store, and process your data when you use the Medha-One website, authenticated web application, and native desktop software.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#F47738]" />
              <span>2. Data We Collect</span>
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong className="text-[#101828] dark:text-white">Account Credentials:</strong> Full name, email address, password hashes managed via Supabase Auth (bcrypt-hashed with zero plaintext storage), and session audit records.</li>
              <li><strong className="text-[#101828] dark:text-white">Interview Content:</strong> Questions submitted, code written in practice workspaces, and voice transcriptions processed during mock interview practice sessions.</li>
              <li><strong className="text-[#101828] dark:text-white">Resume Information:</strong> Resumes voluntarily uploaded for skill extraction, ATS scoring, and JD alignment.</li>
              <li><strong className="text-[#101828] dark:text-white">Billing Records:</strong> Subscription state and transaction tokens managed via PCI-DSS compliant providers (Razorpay and Stripe). We never store raw debit/credit card numbers.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>3. Strict AI Model Confidentiality</span>
            </h2>
            <p>
              <strong className="text-[#101828] dark:text-white">We do NOT use candidate practice sessions, resumes, or code submissions to train public AI models.</strong> Requests to LLM inference gateways (Anthropic Claude, OpenAI, Google DeepMind) are dispatched through zero-data-retention enterprise API endpoints where candidate intellectual property and proprietary code remain isolated and untracked.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#101828] dark:text-white">4. Data Deletion and Portability</h2>
            <p>
              You maintain full ownership of your data. You may request complete deletion of your account and associated session histories at any time through your Profile Settings or by emailing <a href="mailto:privacy@medha-one.com" className="text-[#F47738] underline hover:text-[#D9571E]">privacy@medha-one.com</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
