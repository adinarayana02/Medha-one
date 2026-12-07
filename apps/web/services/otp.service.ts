import type { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import {
  RESEND_COOLDOWN_SECONDS,
  mapOtpAuthError,
  maskEmail,
  normalizeEmail,
  validateEmail,
  validateFullName,
  validateOtpCode,
  validatePassword,
} from "../lib/auth-validation";

export interface OtpSupabaseClient {
  auth: {
    signUp: (params: {
      email: string;
      password: string;
      options?: { data?: Record<string, unknown> };
    }) => Promise<{ data: { user: SupabaseUser | null; session: Session | null }; error: unknown }>;
    verifyOtp: (params: {
      email: string;
      token: string;
      type: "email";
    }) => Promise<{ data: { user: SupabaseUser | null; session: Session | null }; error: unknown }>;
    resend: (params: {
      type: "signup";
      email: string;
    }) => Promise<{ data: unknown; error: unknown }>;
    signOut?: () => Promise<{ error: unknown }>;
  };
}

export interface SignUpOtpResult {
  success: boolean;
  email?: string;
  maskedEmail?: string;
  requiresEmailVerification?: boolean;
  error?: string;
}

export interface VerifyOtpResult {
  success: boolean;
  user?: SupabaseUser;
  session?: Session;
  error?: string;
}

export interface ResendOtpResult {
  success: boolean;
  message?: string;
  retryAfterSeconds?: number;
  error?: string;
}

const inMemoryCooldowns = new Map<string, number>();

export function isSupabaseUserVerified(sbUser: SupabaseUser | null | undefined): boolean {
  if (!sbUser) return false;
  return Boolean(sbUser.email_confirmed_at || sbUser.confirmed_at);
}

export function getCooldownRemainingSeconds(email: string, nowMs: number = Date.now()): number {
  const normalized = normalizeEmail(email);
  if (!normalized) return 0;
  const expiresAt = inMemoryCooldowns.get(normalized) ?? 0;
  if (expiresAt <= nowMs) {
    inMemoryCooldowns.delete(normalized);
    return 0;
  }
  return Math.ceil((expiresAt - nowMs) / 1000);
}

export function setResendCooldown(
  email: string,
  seconds: number = RESEND_COOLDOWN_SECONDS,
  nowMs: number = Date.now()
): number {
  const normalized = normalizeEmail(email);
  if (!normalized) return 0;
  const duration = Math.max(1, seconds);
  inMemoryCooldowns.set(normalized, nowMs + duration * 1000);
  return duration;
}

export function clearResendCooldown(email: string): void {
  const normalized = normalizeEmail(email);
  if (normalized) {
    inMemoryCooldowns.delete(normalized);
  }
}

export async function signUpWithEmailOtp(
  name: string,
  email: string,
  password: string,
  client: OtpSupabaseClient = supabase as unknown as OtpSupabaseClient
): Promise<SignUpOtpResult> {
  const nameErr = validateFullName(name);
  if (nameErr) return { success: false, error: nameErr };

  const cleanEmail = normalizeEmail(email);
  const emailErr = validateEmail(cleanEmail);
  if (emailErr) return { success: false, error: emailErr };

  const pwErr = validatePassword(password);
  if (pwErr) return { success: false, error: pwErr };

  const cleanName = name.trim();

  try {
    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          name: cleanName,
        },
      },
    });

    if (error) {
      const msg =
        typeof error === "object" && error && "message" in error
          ? String((error as { message: unknown }).message).toLowerCase()
          : "";

      // Prevent account enumeration while respecting rate limits / validation failures.
      if (msg.includes("already registered") || msg.includes("already exists")) {
        setResendCooldown(cleanEmail);
        return {
          success: true,
          email: cleanEmail,
          maskedEmail: maskEmail(cleanEmail),
          requiresEmailVerification: true,
        };
      }

      const mapped = mapOtpAuthError(error, "signup");
      return { success: false, error: mapped.message };
    }

    // Never authenticate an unverified user automatically before email OTP verification.
    if (data.session && !isSupabaseUserVerified(data.user)) {
      await client.auth.signOut?.().catch(() => {});
    }

    setResendCooldown(cleanEmail);
    return {
      success: true,
      email: cleanEmail,
      maskedEmail: maskEmail(cleanEmail),
      requiresEmailVerification: true,
    };
  } catch (err) {
    const mapped = mapOtpAuthError(err, "signup");
    return { success: false, error: mapped.message };
  }
}

export async function verifyEmailOtpCode(
  email: string,
  otp: string,
  client: OtpSupabaseClient = supabase as unknown as OtpSupabaseClient
): Promise<VerifyOtpResult> {
  const cleanEmail = normalizeEmail(email);
  const emailErr = validateEmail(cleanEmail);
  if (emailErr) return { success: false, error: emailErr };

  const cleanOtp = otp.trim();
  const otpErr = validateOtpCode(cleanOtp);
  if (otpErr) return { success: false, error: otpErr };

  try {
    const { data, error } = await client.auth.verifyOtp({
      email: cleanEmail,
      token: cleanOtp,
      type: "email",
    });

    if (error) {
      const mapped = mapOtpAuthError(error, "verify");
      return { success: false, error: mapped.message };
    }

    // Do not treat an HTTP 200 alone as verification; verify the authenticated user object and session.
    if (!data?.user || !isSupabaseUserVerified(data.user) || !data.session?.access_token) {
      return {
        success: false,
        error: "Email verification could not be confirmed. Please try again or request a new code.",
      };
    }

    clearResendCooldown(cleanEmail);
    return {
      success: true,
      user: data.user,
      session: data.session,
    };
  } catch (err) {
    const mapped = mapOtpAuthError(err, "verify");
    return { success: false, error: mapped.message };
  }
}

export async function resendSignupOtpCode(
  email: string,
  client: OtpSupabaseClient = supabase as unknown as OtpSupabaseClient
): Promise<ResendOtpResult> {
  const cleanEmail = normalizeEmail(email);
  const emailErr = validateEmail(cleanEmail);
  if (emailErr) return { success: false, error: emailErr };

  const remaining = getCooldownRemainingSeconds(cleanEmail);
  if (remaining > 0) {
    return {
      success: false,
      retryAfterSeconds: remaining,
      error: `Please wait ${remaining} seconds before requesting a new verification code.`,
    };
  }

  try {
    const { error } = await client.auth.resend({
      type: "signup",
      email: cleanEmail,
    });

    if (error) {
      const mapped = mapOtpAuthError(error, "resend");
      if (mapped.isRateLimited) {
        const retry = setResendCooldown(cleanEmail, mapped.retryAfterSeconds || RESEND_COOLDOWN_SECONDS);
        return {
          success: false,
          retryAfterSeconds: retry,
          error: mapped.message,
        };
      }
      return { success: false, error: mapped.message };
    }

    const cooldown = setResendCooldown(cleanEmail, RESEND_COOLDOWN_SECONDS);
    return {
      success: true,
      retryAfterSeconds: cooldown,
      message: "If an unverified account exists for this email, a new 6-digit code has been sent.",
    };
  } catch (err) {
    const mapped = mapOtpAuthError(err, "resend");
    return { success: false, error: mapped.message };
  }
}
