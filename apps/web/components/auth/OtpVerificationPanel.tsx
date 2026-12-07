"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  OTP_LENGTH,
  RESEND_COOLDOWN_SECONDS,
  maskEmail,
  sanitizeOtpDigits,
  validateOtpCode,
} from "@/lib/auth-validation";

export interface OtpVerificationPanelProps {
  email: string;
  initialCooldownSeconds?: number;
  onVerify: (otp: string) => Promise<{ success: boolean; error?: string }>;
  onResend: () => Promise<{ success: boolean; message?: string; retryAfterSeconds?: number; error?: string }>;
  onChangeEmail?: () => void;
  changeEmailLabel?: string;
}

export function OtpVerificationPanel({
  email,
  initialCooldownSeconds = RESEND_COOLDOWN_SECONDS,
  onVerify,
  onResend,
  onChangeEmail,
  changeEmailLabel = "Use a different email",
}: OtpVerificationPanelProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(initialCooldownSeconds);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const submitLockRef = useRef(false);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    setCooldownSeconds(initialCooldownSeconds);
  }, [initialCooldownSeconds]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const code = digits.join("");
  const masked = maskEmail(email);

  const focusInput = (index: number) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const submitCode = async (candidateCode: string) => {
    if (submitLockRef.current || isVerifying || successMessage) return;

    const validationError = validateOtpCode(candidateCode);
    if (validationError) {
      setError(validationError);
      const firstEmpty = digits.findIndex((d) => !d);
      focusInput(firstEmpty === -1 ? OTP_LENGTH - 1 : firstEmpty);
      return;
    }

    submitLockRef.current = true;
    setIsVerifying(true);
    setError("");
    setStatusMessage("");

    try {
      const result = await onVerify(candidateCode);
      if (result.success) {
        setSuccessMessage("Email verified! Redirecting you to your Medha-One workspace...");
      } else {
        setError(result.error || "Invalid or expired verification code.");
      }
    } finally {
      submitLockRef.current = false;
      setIsVerifying(false);
    }
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    if (isVerifying || successMessage) return;
    setError("");
    setStatusMessage("");

    const cleaned = sanitizeOtpDigits(rawValue);
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle autofill / multi-character input inside one cell
    if (cleaned.length > 1) {
      const next = [...digits];
      const startIndex = cleaned.length >= OTP_LENGTH ? 0 : index;
      for (let offset = 0; offset < cleaned.length && startIndex + offset < OTP_LENGTH; offset++) {
        next[startIndex + offset] = cleaned[offset];
      }
      setDigits(next);
      const nextFocus = Math.min(OTP_LENGTH - 1, startIndex + cleaned.length);
      focusInput(nextFocus);
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (index < OTP_LENGTH - 1) {
      focusInput(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isVerifying || successMessage) return;

    if (e.key === "Backspace") {
      e.preventDefault();
      setError("");
      setDigits((prev) => {
        const next = [...prev];
        if (next[index]) {
          next[index] = "";
          return next;
        }
        if (index > 0) {
          next[index - 1] = "";
          window.requestAnimationFrame(() => focusInput(index - 1));
        }
        return next;
      });
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusInput(index - 1);
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusInput(index + 1);
      return;
    }

    if (e.key === "Home") {
      e.preventDefault();
      focusInput(0);
      return;
    }

    if (e.key === "End") {
      e.preventDefault();
      focusInput(OTP_LENGTH - 1);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      void submitCode(code);
    }
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    if (isVerifying || successMessage) return;
    const pasted = sanitizeOtpDigits(e.clipboardData.getData("text"));
    if (!pasted) return;

    e.preventDefault();
    setError("");
    setStatusMessage("");

    const next = [...digits];
    const startIndex = pasted.length >= OTP_LENGTH ? 0 : index;
    for (let offset = 0; offset < pasted.length && startIndex + offset < OTP_LENGTH; offset++) {
      next[startIndex + offset] = pasted[offset];
    }
    setDigits(next);

    const lastFilled = Math.min(OTP_LENGTH - 1, startIndex + pasted.length - 1);
    const nextEmpty = next.findIndex((d) => !d);
    focusInput(nextEmpty === -1 ? lastFilled : nextEmpty);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCode(code);
  };

  const handleResendClick = async () => {
    if (cooldownSeconds > 0 || isResending || isVerifying || successMessage) return;
    setIsResending(true);
    setError("");
    setStatusMessage("");

    try {
      const result = await onResend();
      if (result.success) {
        setDigits(Array(OTP_LENGTH).fill(""));
        setCooldownSeconds(result.retryAfterSeconds ?? RESEND_COOLDOWN_SECONDS);
        setStatusMessage(
          result.message ||
            "A new 6-digit verification code has been sent if this email has a pending signup."
        );
        focusInput(0);
      } else {
        if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
          setCooldownSeconds(result.retryAfterSeconds);
        }
        setError(result.error || "Failed to resend verification code.");
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="space-y-3 text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-orange/10 border border-brand-orange/25 flex items-center justify-center text-brand-orange">
          <Mail className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-serif font-medium text-medha-text tracking-tight">
            Check your email
          </h1>
          <p className="text-sm text-medha-secondary leading-relaxed">
            We&apos;ve sent a 6-digit verification code to your email address.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-medha-surfaceSecondary border border-medha-border text-xs font-mono font-medium text-medha-text">
          <span>{masked}</span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-3.5 rounded-btn bg-red-500/10 border border-red-500/30 text-xs text-red-500 font-medium text-left"
        >
          {error}
        </div>
      )}

      {statusMessage && !error && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-btn bg-brand-orange/10 border border-brand-orange/25 text-xs text-medha-text font-medium text-left"
        >
          {statusMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-btn bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-5" noValidate>
        <div className="space-y-2">
          <label
            id="otp-group-label"
            className="block text-xs font-semibold text-medha-text text-center uppercase tracking-wider"
          >
            Enter 6-digit verification code
          </label>
          <div
            role="group"
            aria-labelledby="otp-group-label"
            className="grid grid-cols-6 gap-2 sm:gap-2.5 max-w-[360px] mx-auto"
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
                aria-invalid={Boolean(error)}
                value={digit}
                disabled={isVerifying || Boolean(successMessage)}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={(e) => handlePaste(index, e)}
                onFocus={(e) => e.currentTarget.select()}
                className={`h-12 sm:h-14 w-full text-center text-lg sm:text-xl font-mono font-semibold rounded-btn bg-medha-surface border text-medha-text transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-orange/25 focus:border-brand-orange disabled:opacity-50 disabled:cursor-not-allowed ${
                  error
                    ? "border-[#D92D20] focus:ring-red-500/20 focus:border-[#D92D20]"
                    : digit
                      ? "border-brand-orange/60"
                      : "border-medha-border hover:border-medha-borderStrong"
                }`}
              />
            ))}
          </div>
          <p className="text-[11px] text-medha-muted text-center">
            Tip: You can paste all 6 digits directly from your email.
          </p>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isVerifying}
          disabled={isVerifying || Boolean(successMessage)}
        >
          {isVerifying ? "Verifying..." : "Verify"}
        </Button>
      </form>

      <div className="pt-2 space-y-3 border-t border-medha-border text-center">
        <div className="flex items-center justify-center gap-2 text-xs text-medha-secondary">
          <span>Didn&apos;t receive the code?</span>
          <button
            type="button"
            onClick={handleResendClick}
            disabled={cooldownSeconds > 0 || isResending || isVerifying || Boolean(successMessage)}
            className="inline-flex items-center gap-1.5 font-semibold text-brand-orange hover:underline disabled:text-medha-muted disabled:no-underline disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}`} aria-hidden="true" />
            {cooldownSeconds > 0
              ? `Resend OTP in ${cooldownSeconds}s`
              : isResending
                ? "Sending..."
                : "Resend OTP"}
          </button>
        </div>

        <p className="text-[11px] text-medha-muted leading-relaxed">
          Check your spam or promotions folder, or{" "}
          <Link href="/login" className="text-brand-orange font-medium hover:underline">
            sign in
          </Link>{" "}
          if you already verified your account.
        </p>

        {onChangeEmail && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onChangeEmail}
              disabled={isVerifying || Boolean(successMessage)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-medha-secondary hover:text-medha-text transition-colors disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              {changeEmailLabel}
            </button>
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-medha-muted pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
          <span>Protected by Medha-One &amp; Supabase Auth verification</span>
        </div>
      </div>
    </div>
  );
}
