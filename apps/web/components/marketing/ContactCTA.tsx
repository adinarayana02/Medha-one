"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Mail, Home } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function ContactCTA() {
  const { user } = useAuth();
  return (
    <section className="py-20 md:py-28 bg-medha-bg">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="relative rounded-2xl bg-brand-navy text-white p-10 sm:p-14 md:p-16 overflow-hidden border border-brand-darkBorder shadow-float">
          <div className="relative z-10 max-w-2xl space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-darkOrange">
              Start Technical Preparation
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading tracking-tight leading-tight">
              Begin your technical career preparation today.
            </h2>
            <p className="text-sm sm:text-base text-brand-darkTextSecondary leading-relaxed">
              Experience the depth of our interview simulation and algorithmic analysis tools with our free community plan, or explore enterprise cohorts.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-4">
              <Link
                href={user ? "/app" : "/register"}
                className="h-12 px-7 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-subtle hover:shadow transition-all duration-150"
              >
                {user ? <Home className="w-4 h-4" /> : null}
                <span>{user ? "Open Workspace Dashboard" : "Create free account"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="h-12 px-6 rounded-btn bg-white/10 hover:bg-white/15 text-white border border-white/20 text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-150"
              >
                <Mail className="w-4 h-4 text-brand-darkOrange" />
                <span>Contact sales & support</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
