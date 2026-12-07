"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Eye, EyeOff, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";
import { OtpVerificationPanel } from "@/components/auth/OtpVerificationPanel";
import {
  normalizeEmail,
  validateEmail,
  validateFullName,
  validatePassword,
} from "@/lib/auth-validation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"form" | "verify">("form");
  const [pendingEmail, setPendingEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, isLoading, register, verifyEmailOtp, resendVerificationOtp, loginWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && user.isConfirmed !== false) {
      router.replace("/app");
    }
  }, [isLoading, user, router]);

  if (!isLoading && user && user.isConfirmed !== false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-medha-bg text-medha-secondary text-sm">
        Already signed in. Opening your workspace...
      </div>
    );
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setSuccessMessage(null);

    const nameErr = validateFullName(name);
    if (nameErr) {
      setError(nameErr);
      return;
    }

    const cleanEmail = normalizeEmail(email);
    const emailErr = validateEmail(cleanEmail);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    const pwErr = validatePassword(password);
    if (pwErr) {
      setError(pwErr);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreeTerms) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await register(name.trim(), cleanEmail, password);
      if (res.success && res.needsEmailConfirmation) {
        setPendingEmail(res.email || cleanEmail);
        setPassword("");
        setConfirmPassword("");
        setStep("verify");
      } else if (res.success) {
        router.push("/app");
      } else {
        setError(res.error || "Registration failed.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-medha-bg text-medha-text">
      
      {/* Left Column: Architectural Branding Panel (5 cols on lg) */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-brand-navy text-white p-12 flex-col justify-between overflow-hidden border-r border-brand-darkBorder">
        <div className="absolute inset-0 architectural-grid opacity-15 pointer-events-none" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-md bg-white p-1 border border-brand-orange/30 shadow-subtle flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Medha-One Logo" className="w-full h-full object-contain" />
            </div>
            <span className="font-heading font-extrabold text-lg tracking-tight text-white">
              MEDHA<span className="text-brand-orange">-ONE</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 space-y-6 max-w-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 text-brand-darkOrange text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Developer Account Onboarding</span>
          </div>

          <h2 className="text-3xl font-extrabold font-heading tracking-tight leading-snug">
            Technical interview practice and <br />
            <span className="text-brand-orange">code intelligence</span>.
          </h2>

          <p className="text-xs text-brand-darkTextSecondary leading-relaxed">
            Access deterministic algorithmic deconstruction and real-time STAR evaluation to prepare for engineering interviews.
          </p>

          <div className="space-y-2 pt-4 border-t border-white/10 text-xs text-brand-darkTextSecondary">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-orange" />
              <span>Free forever community tier included</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-orange" />
              <span>Full Supabase database persistence</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-orange" />
              <span>Direct desktop app synchronization</span>
            </p>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-white/50">
          © {new Date().getFullYear()} MEDHA-ONE Technologies. All rights reserved.
        </div>
      </div>

      {/* Right Column: Register Form (7 cols on lg) */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-16 relative">
        <div className="flex items-center justify-between pb-6">
          <Link href="/" className="lg:hidden inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-white p-1 border border-brand-orange/30 shadow-subtle flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Medha-One Official Logo" className="w-full h-full object-contain" />
            </div>
            <span className="font-heading font-extrabold text-base tracking-tight text-medha-text">
              MEDHA<span className="text-brand-orange">-ONE</span>
            </span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="max-w-md w-full mx-auto space-y-6">
          {step === "verify" ? (
            <OtpVerificationPanel
              email={pendingEmail}
              initialCooldownSeconds={60}
              onVerify={async (otp) => {
                const res = await verifyEmailOtp(pendingEmail, otp);
                if (res.success) {
                  window.setTimeout(() => {
                    router.push("/app");
                  }, 450);
                }
                return res;
              }}
              onResend={() => resendVerificationOtp(pendingEmail)}
              onChangeEmail={() => {
                setStep("form");
                setError(null);
              }}
              changeEmailLabel="Back to registration"
            />
          ) : (
            <>
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-medha-text font-heading tracking-tight">
              Create your account
            </h1>
            <p className="text-xs text-medha-secondary">
              Get started with our foundational AI career intelligence suite.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-btn bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-[#D92D20] dark:text-red-400 font-medium animate-in fade-in">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="p-4 rounded-btn bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 space-y-2 animate-in fade-in">
              <p className="font-semibold">{successMessage}</p>
              <Link href="/login" className="inline-block text-brand-orange underline font-bold">
                Proceed to Sign In &rarr;
              </Link>
            </div>
          )}

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={async () => {
              setError(null);
              try {
                await loginWithGoogle();
              } catch (err: any) {
                setError(err?.message || "Google sign-in is not configured or was cancelled.");
              }
            }}
            className="w-full h-11 px-4 rounded-btn bg-medha-surface hover:bg-medha-surfaceSecondary border border-medha-border text-xs font-semibold text-medha-text shadow-subtle flex items-center justify-center gap-3 transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-medha-border w-full" />
            <span className="bg-medha-bg px-3 text-[11px] text-medha-muted uppercase tracking-wider font-semibold">
              Or with email
            </span>
          </div>

          <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
            <Input
              label="Full Name"
              placeholder="e.g. Alex Chen"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Work or Personal Email"
              type="email"
              placeholder="engineer@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div>
              <label className="text-xs font-semibold text-medha-text block mb-1">
                Password (min. 8 characters, letter &amp; number)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-[46px] rounded-btn bg-medha-surface border border-medha-border text-sm text-medha-text px-3.5 pr-10 focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-medha-muted hover:text-medha-text"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-medha-text block mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-[46px] rounded-btn bg-medha-surface border border-medha-border text-sm text-medha-text px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange"
                required
              />
            </div>

            <div className="flex items-start gap-2 pt-1">
              <input
                id="terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 rounded border-medha-border text-brand-orange focus:ring-brand-orange"
              />
              <label htmlFor="terms" className="text-[11px] text-medha-secondary leading-relaxed">
                I accept the{" "}
                <Link href="/terms" className="text-medha-text underline hover:text-brand-orange">Terms of Service</Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-medha-text underline hover:text-brand-orange">Privacy Policy</Link>.
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              className="w-full h-11"
            >
              <span>Create MEDHA-ONE Account</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="text-center text-xs text-medha-secondary">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-brand-orange hover:text-brand-burnt">
              Sign in to your account
            </Link>
          </p>
            </>
          )}
        </div>

        <div className="pt-6 text-center text-[11px] text-medha-muted">
          Your credentials and session data are stored securely on Supabase.
        </div>
      </div>

    </div>
  );
}
