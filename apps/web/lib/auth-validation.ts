export const OTP_LENGTH = 6;
export const RESEND_COOLDOWN_SECONDS = 60;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateFullName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return "Please enter your full name.";
  }
  if (trimmed.length < 2) {
    return "Full name must be at least 2 characters.";
  }
  if (trimmed.length > 100) {
    return "Full name must be 100 characters or fewer.";
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return "Please enter your email address.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(normalized) || normalized.length > 254) {
    return "Please enter a valid email address.";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return "Please enter a password.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (password.length > 128) {
    return "Password must be 128 characters or fewer.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number.";
  }
  return null;
}

export function sanitizeOtpDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function validateOtpCode(otp: string): string | null {
  const cleaned = otp.trim();
  if (!/^\d{6}$/.test(cleaned)) {
    return "Please enter the complete 6-digit verification code.";
  }
  return null;
}

export function maskEmail(email: string): string {
  const normalized = normalizeEmail(email);
  const atIndex = normalized.indexOf("@");
  if (atIndex <= 0) {
    return "***";
  }
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  if (!domain) {
    return "***";
  }
  return `${local[0]}***@${domain}`;
}

export interface MappedAuthError {
  message: string;
  isRateLimited?: boolean;
  retryAfterSeconds?: number;
  requiresVerification?: boolean;
}

export function mapOtpAuthError(
  err: unknown,
  context: "signup" | "verify" | "resend" | "login"
): MappedAuthError {
  const raw =
    typeof err === "string"
      ? err
      : err && typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string"
        ? (err as { message: string }).message
        : "";
  const status =
    err && typeof err === "object" && "status" in err && typeof (err as { status: unknown }).status === "number"
      ? (err as { status: number }).status
      : undefined;

  const lower = raw.toLowerCase();

  if (
    status === 429 ||
    lower.includes("rate limit") ||
    lower.includes("too many requests") ||
    lower.includes("over_email_send_rate_limit") ||
    lower.includes("only request this after")
  ) {
    const secMatch = raw.match(/(\d+)\s*seconds?/i);
    const retryAfterSeconds = secMatch ? Math.max(1, Number(secMatch[1])) : RESEND_COOLDOWN_SECONDS;
    return {
      message: `Too many requests. Please wait ${retryAfterSeconds} seconds before trying again.`,
      isRateLimited: true,
      retryAfterSeconds,
    };
  }

  if (lower.includes("failed to fetch") || lower.includes("networkerror") || lower.includes("network error")) {
    return {
      message: "Network error while contacting the authentication service. Please check your connection and try again.",
    };
  }

  if (lower.includes("email not confirmed") || lower.includes("email_not_verified")) {
    return {
      message: "Please verify your email address with the 6-digit code sent to your inbox.",
      requiresVerification: true,
    };
  }

  if (context === "verify") {
    if (
      lower.includes("expired") ||
      lower.includes("otp_expired") ||
      lower.includes("invalid") ||
      lower.includes("token") ||
      status === 400 ||
      status === 401 ||
      status === 403
    ) {
      return {
        message: "This verification code is invalid or has expired. Please check the code or request a new one.",
      };
    }
    return {
      message: "Unable to verify this code right now. Please try again.",
    };
  }

  if (context === "resend") {
    return {
      message: "Unable to send a new verification code right now. Please wait a moment and try again.",
    };
  }

  if (context === "login") {
    if (lower.includes("invalid login credentials") || lower.includes("invalid email or password")) {
      return {
        message: "Invalid email or password combination.",
      };
    }
    if (lower.includes("disabled")) {
      return {
        message: "This account has been disabled. Please contact support.",
      };
    }
    return {
      message: raw || "Authentication failed.",
    };
  }

  if (lower.includes("password")) {
    return {
      message: raw || "Password does not meet security requirements.",
    };
  }

  if (lower.includes("database error")) {
    return {
      message: "Account setup encountered a temporary database issue. Please try again in a moment.",
    };
  }

  if (lower.includes("sending") && lower.includes("email")) {
    return {
      message: "We could not deliver the verification email right now. Please check your email address or try again shortly.",
    };
  }

  if (lower.includes("email") && lower.includes("invalid")) {
    return {
      message: "Please enter a valid email address that can receive verification codes.",
    };
  }

  if (lower.includes("signups not allowed") || lower.includes("signup disabled")) {
    return {
      message: "New email registrations are currently disabled. Please contact support.",
    };
  }

  return {
    message: raw && raw.length < 180 ? raw : "Unable to create your account right now. Please try again.",
  };
}
