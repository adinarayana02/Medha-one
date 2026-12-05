"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Mail, ArrowRight, CheckCircle2, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { apiRequest } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    setError(null);

    try {
      const cleanEmail = email.trim().toLowerCase();
      await apiRequest("/auth/forgot-password", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email: cleanEmail }),
      }).catch(() => {});

      const redirectUrl = typeof window !== "undefined"
        ? `${window.location.origin}/reset-password`
        : `${process.env.NEXT_PUBLIC_APP_URL || "https://medha-one.vercel.app"}/reset-password`;

      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: redirectUrl,
      });

      if (resetErr) {
        console.warn("Supabase password reset notice:", resetErr.message);
      }
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Failed to dispatch recovery link.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-10 bg-medha-bg text-medha-text">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto pb-8">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-white p-1 border border-brand-orange/30 shadow-subtle flex items-center justify-center shrink-0">
            <img src="/logo.png" alt="Medha-One Official Logo" className="w-full h-full object-contain" />
          </div>
          <span className="font-heading font-extrabold text-base tracking-tight text-medha-text">
            MEDHA<span className="text-brand-orange">-ONE</span>
          </span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto my-auto p-8 rounded-card bg-medha-surface border border-medha-border shadow-card space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-medha-text font-heading tracking-tight">
            Reset Password
          </h1>
          <p className="text-xs text-medha-secondary">
            Enter your registered email and we&apos;ll dispatch a secure recovery link.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-btn bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-[#D92D20] font-medium">
            {error}
          </div>
        )}

        {sent ? (
          <div className="text-center py-6 space-y-4 animate-in fade-in">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-medha-text font-heading">
              Recovery Link Dispatched
            </h3>
            <p className="text-xs text-medha-secondary leading-relaxed">
              If an account is associated with <strong>{email}</strong>, check your email for password reset instructions.
            </p>
            <div className="pt-2">
              <Link href="/login">
                <Button variant="secondary" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                  Return to sign in
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Registered Email"
              type="email"
              placeholder="engineer@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isLoading}
              className="w-full h-11"
            >
              <span>Dispatch Recovery Instructions</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        )}

        <div className="pt-4 border-t border-medha-border text-center">
          <Link
            href="/login"
            className="text-xs font-semibold text-brand-orange hover:text-brand-burnt inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Sign In</span>
          </Link>
        </div>
      </div>

      <div className="text-center text-[11px] text-medha-muted pt-8">
        Secured via Supabase Auth. All password reset tokens expire in 60 minutes.
      </div>
    </div>
  );
}
