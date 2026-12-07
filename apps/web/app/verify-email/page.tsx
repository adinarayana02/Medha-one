"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { OtpVerificationPanel } from "@/components/auth/OtpVerificationPanel";
import { normalizeEmail, validateEmail } from "@/lib/auth-validation";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isLoading, verifyEmailOtp, resendVerificationOtp } = useAuth();

  const initialEmail = normalizeEmail(searchParams.get("email") || "");
  const initialEmailError = initialEmail ? validateEmail(initialEmail) : "missing";

  const [activeEmail, setActiveEmail] = useState<string>(initialEmailError ? "" : initialEmail);
  const [emailInput, setEmailInput] = useState<string>(initialEmailError ? "" : initialEmail);
  const [emailFormError, setEmailFormError] = useState<string>("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!isLoading && user && user.isConfirmed !== false) {
      router.replace("/app");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    const paramEmail = normalizeEmail(searchParams.get("email") || "");
    if (paramEmail && !validateEmail(paramEmail)) {
      setActiveEmail(paramEmail);
      setEmailInput(paramEmail);
    }
  }, [searchParams]);

  if (!isLoading && user && user.isConfirmed !== false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-medha-bg text-medha-secondary text-sm">
        Email already verified. Opening your workspace...
      </div>
    );
  }

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailFormError("");

    const clean = normalizeEmail(emailInput);
    const err = validateEmail(clean);
    if (err) {
      setEmailFormError(err);
      return;
    }

    setIsSending(true);
    try {
      const res = await resendVerificationOtp(clean);
      if (!res.success && res.retryAfterSeconds === undefined) {
        setEmailFormError(res.error || "Unable to send verification code right now.");
        return;
      }
      setActiveEmail(clean);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-medha-bg text-medha-text">
      {/* Left Column: Architectural Branding Panel */}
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
            <span>Email OTP Verification</span>
          </div>

          <h2 className="text-3xl font-extrabold font-heading tracking-tight leading-snug">
            Secure Account Activation for <br />
            <span className="text-brand-darkOrange">Medha-One</span>.
          </h2>

          <p className="text-xs text-brand-darkTextSecondary leading-relaxed">
            Enter the 6-digit one-time passcode sent to your email address to activate your Medha-One workspace and sync across web and desktop.
          </p>
        </div>

        <div className="relative z-10 text-xs text-brand-darkTextMuted">
          &copy; {new Date().getFullYear()} Medha-One Systems. All rights reserved.
        </div>
      </div>

      {/* Right Column: Verification Card */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-12 relative">
        <div className="flex items-center justify-between">
          <Link href="/" className="lg:hidden inline-flex items-center gap-2">
            <img src="/logo.png" alt="Medha-One" className="w-7 h-7 object-contain" />
            <span className="font-heading font-extrabold text-base text-medha-text">
              MEDHA<span className="text-brand-orange">-ONE</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-xs text-medha-muted hidden sm:inline">Remembered your verified account?</span>
            <Link href="/login" className="text-xs font-semibold text-brand-orange hover:underline">
              Sign in
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="max-w-md w-full mx-auto my-auto py-8">
          {activeEmail ? (
            <OtpVerificationPanel
              email={activeEmail}
              initialCooldownSeconds={searchParams.get("sent") === "1" ? 60 : 0}
              onVerify={async (otp) => {
                const res = await verifyEmailOtp(activeEmail, otp);
                if (res.success) {
                  window.setTimeout(() => {
                    router.push("/app");
                  }, 450);
                }
                return res;
              }}
              onResend={() => resendVerificationOtp(activeEmail)}
              onChangeEmail={() => router.push("/register")}
              changeEmailLabel="Back to registration"
            />
          ) : (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h1 className="text-3xl font-serif font-medium text-medha-text tracking-tight">
                  Verify your email
                </h1>
                <p className="text-sm text-medha-secondary">
                  Enter the email address you registered with to enter your 6-digit verification code or request a new one.
                </p>
              </div>

              {emailFormError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-btn bg-red-500/10 border border-red-500/30 text-xs text-red-500 font-medium"
                >
                  {emailFormError}
                </div>
              )}

              <form onSubmit={handleRequestCode} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@company.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  leftIcon={<Mail className="w-4 h-4" />}
                  required
                />

                <Button type="submit" size="lg" className="w-full" isLoading={isSending}>
                  Continue to Verification
                </Button>
              </form>

              <p className="text-xs text-center text-medha-muted">
                Need a new account?{" "}
                <Link href="/register" className="text-brand-orange font-semibold hover:underline">
                  Create account
                </Link>
              </p>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-medha-muted">
          Protected by Medha-One Email OTP Authentication.
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-medha-bg text-medha-secondary text-sm">
          Loading verification...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
