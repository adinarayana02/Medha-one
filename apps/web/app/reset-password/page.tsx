"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CheckCircle2, ArrowRight, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { apiRequest } from "@/lib/api-client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        localStorage.setItem("medha_token", session.access_token);
        await supabase.auth.updateUser({ password }).catch(() => {});
      }

      await apiRequest("/auth/set-password", {
        method: "POST",
        body: JSON.stringify({ new_password: password }),
      });

      setDone(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch (err: any) {
      setError(err?.message || "Please open this page from your password recovery email link.");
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
            Set New Password
          </h1>
          <p className="text-xs text-medha-secondary">
            Create a password to sign in directly with your email address.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-btn bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-[#D92D20] font-medium">
            {error}
          </div>
        )}

        {done ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-medha-text font-heading">Password Updated</h3>
            <p className="text-xs text-medha-secondary">Redirecting you to sign in...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-medha-text block mb-1.5">
                New Password (min. 8 characters)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-[46px] rounded-btn bg-medha-surface border border-medha-border text-sm text-medha-text px-3.5 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-medha-muted"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-medha-text block mb-1.5">
                Confirm New Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-[46px] rounded-btn bg-medha-surface border border-medha-border text-sm text-medha-text px-3.5"
                required
              />
            </div>

            <Button type="submit" variant="primary" size="md" isLoading={isLoading} className="w-full h-11">
              <span>Save Password</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        )}
      </div>

      <div className="text-center text-xs text-medha-muted">
        <Link href="/login" className="text-brand-orange hover:underline">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
