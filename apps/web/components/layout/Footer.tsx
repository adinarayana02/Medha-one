import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-medha-surface border-t border-medha-border text-medha-secondary text-xs">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 lg:gap-12">
          {/* Brand Info (2 cols on md) */}
          <div className="col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-white p-1 border border-brand-orange/30 shadow-subtle flex items-center justify-center shrink-0">
                <img src="/logo.png" alt="Medha-One Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-heading font-extrabold text-lg tracking-tight text-medha-text">
                MEDHA<span className="text-brand-orange">-ONE</span>
              </span>
            </Link>

            <p className="text-xs text-medha-secondary leading-relaxed max-w-sm">
              Your real-time AI interview copilot and career intelligence platform. Live transcription, algorithmic assistance, and undetectable screen overlay.
            </p>

            <div className="pt-2">
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800">
                <span className="w-1.5 h-1.5 rounded-sm bg-emerald-500" />
                <span>All Systems Operational (99.98% SLA)</span>
              </span>
            </div>
          </div>

          {/* Product Column */}
          <div className="space-y-3">
            <p className="font-bold text-xs uppercase tracking-wider text-medha-text font-heading">
              Product
            </p>
            <ul className="space-y-2">
              <li><Link href="/app/interview" className="hover:text-medha-text transition-colors">Pricing</Link></li>
              <li><Link href="/app/analyze" className="hover:text-medha-text transition-colors">Compare Tools</Link></li>
              <li><Link href="/app/coding" className="hover:text-medha-text transition-colors">Blogs</Link></li>

            </ul>
          </div>


          {/* Legal Column */}
          <div className="space-y-3">
            <p className="font-bold text-xs uppercase tracking-wider text-medha-text font-heading">
              Legal
            </p>
            <ul className="space-y-2">
              <li><Link href="/terms" className="hover:text-medha-text transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link href="/privacy" className="hover:text-medha-text transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refund" className="hover:text-medha-text transition-colors">Refunds &amp; Cancellation</Link></li>
              <li><Link href="/delivery" className="hover:text-medha-text transition-colors">Delivery Policy</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with Reference 3D Ribbon Logo */}
        <div className="pt-12 mt-12 border-t border-medha-border flex flex-col sm:flex-row items-center justify-between gap-4 text-medha-muted relative">
          <p>© {currentYear} MEDHA-ONE Technologies Pvt Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p className="text-[11px]">Real-time AI Interview Intelligence. Thoughtfully engineered.</p>
            {/* Reference 3D Ribbon Emblem */}
            <div className="w-9 h-9 p-0.5 rounded-md bg-white border border-brand-orange/30 shadow-subtle flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Medha-One 3D Ribbon" className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
