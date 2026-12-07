import test from "node:test";
import assert from "node:assert/strict";

import {
  mapOtpAuthError,
  maskEmail,
  normalizeEmail,
  sanitizeOtpDigits,
  validateEmail,
  validateFullName,
  validateOtpCode,
  validatePassword,
} from "../lib/auth-validation";
import {
  clearResendCooldown,
  getCooldownRemainingSeconds,
  isSupabaseUserVerified,
  resendSignupOtpCode,
  signUpWithEmailOtp,
  verifyEmailOtpCode,
  type OtpSupabaseClient,
} from "../services/otp.service";

function createMockClient(overrides: Partial<OtpSupabaseClient["auth"]> = {}): OtpSupabaseClient {
  return {
    auth: {
      signUp: async ({ email }) => ({
        data: {
          user: {
            id: "user-123",
            email,
            app_metadata: {},
            user_metadata: {},
            aud: "authenticated",
            created_at: "2026-01-01T00:00:00Z",
          } as never,
          session: null,
        },
        error: null,
      }),
      verifyOtp: async ({ email }) => ({
        data: {
          user: {
            id: "user-123",
            email,
            email_confirmed_at: "2026-01-01T00:01:00Z",
            app_metadata: {},
            user_metadata: { email_verified: true },
            aud: "authenticated",
            created_at: "2026-01-01T00:00:00Z",
          } as never,
          session: {
            access_token: "sb-access-token",
            refresh_token: "sb-refresh-token",
            expires_in: 3600,
            token_type: "bearer",
            user: {} as never,
          },
        },
        error: null,
      }),
      resend: async () => ({ data: {}, error: null }),
      signOut: async () => ({ error: null }),
      ...overrides,
    },
  };
}

test("validation helpers normalize emails, mask addresses, and enforce 6-digit OTPs", () => {
  assert.equal(normalizeEmail("  Alex.Chen@GMAIL.com "), "alex.chen@gmail.com");
  assert.equal(maskEmail("alex.chen@gmail.com"), "a***@gmail.com");
  assert.equal(maskEmail("a@medha-one.com"), "a***@medha-one.com");
  assert.equal(maskEmail("invalid"), "***");

  assert.equal(validateFullName("A"), "Full name must be at least 2 characters.");
  assert.equal(validateFullName("Alex Chen"), null);

  assert.equal(validateEmail("not-an-email"), "Please enter a valid email address.");
  assert.equal(validateEmail("alex@gmail.com"), null);

  assert.equal(validatePassword("short"), "Password must be at least 8 characters.");
  assert.equal(validatePassword("onlyletters"), "Password must contain at least one letter and one number.");
  assert.equal(validatePassword("Password123"), null);

  assert.equal(sanitizeOtpDigits("12-34 5678"), "123456");
  assert.equal(validateOtpCode("12345"), "Please enter the complete 6-digit verification code.");
  assert.equal(validateOtpCode("12a456"), "Please enter the complete 6-digit verification code.");
  assert.equal(validateOtpCode("123456"), null);
});

test("signUpWithEmailOtp normalizes email, requires verification, and prevents enumeration", async () => {
  let capturedEmail = "";
  let signOutCalled = false;

  const client = createMockClient({
    signUp: async ({ email }) => {
      capturedEmail = email;
      return {
        data: {
          user: {
            id: "unconfirmed-1",
            email,
            email_confirmed_at: undefined,
            confirmed_at: undefined,
          } as never,
          // Simulate defensive signOut if a session were ever attached to an unconfirmed user
          session: { access_token: "unexpected", token_type: "bearer" } as never,
        },
        error: null,
      };
    },
    signOut: async () => {
      signOutCalled = true;
      return { error: null };
    },
  });

  clearResendCooldown("alex@gmail.com");
  const res = await signUpWithEmailOtp("  Alex Chen ", "  ALEX@Gmail.com ", "Password123", client);
  assert.equal(res.success, true);
  assert.equal(res.email, "alex@gmail.com");
  assert.equal(res.maskedEmail, "a***@gmail.com");
  assert.equal(res.requiresEmailVerification, true);
  assert.equal(capturedEmail, "alex@gmail.com");
  assert.equal(signOutCalled, true);

  // Duplicate / already registered error must not disclose email existence
  const dupClient = createMockClient({
    signUp: async () => ({
      data: { user: null, session: null },
      error: { message: "User already registered" },
    }),
  });
  const dupRes = await signUpWithEmailOtp("Alex Chen", "existing@gmail.com", "Password123", dupClient);
  assert.equal(dupRes.success, true);
  assert.equal(dupRes.requiresEmailVerification, true);
});

test("verifyEmailOtpCode enforces 6-digit OTP, uses type=email, and verifies confirmed user state", async () => {
  let verifyParams: unknown = null;
  const client = createMockClient({
    verifyOtp: async (params) => {
      verifyParams = params;
      return {
        data: {
          user: {
            id: "verified-1",
            email: params.email,
            email_confirmed_at: "2026-01-01T00:02:00Z",
          } as never,
          session: { access_token: "valid-jwt", refresh_token: "r", expires_in: 3600, token_type: "bearer", user: {} as never },
        },
        error: null,
      };
    },
  });

  const badCode = await verifyEmailOtpCode("alex@gmail.com", "123", client);
  assert.equal(badCode.success, false);
  assert.equal(verifyParams, null);

  const ok = await verifyEmailOtpCode("  ALEX@gmail.com ", "654321", client);
  assert.equal(ok.success, true);
  assert.deepEqual(verifyParams, { email: "alex@gmail.com", token: "654321", type: "email" });
  assert.equal(isSupabaseUserVerified(ok.user), true);

  // Reject HTTP 200 if user confirmation timestamp is missing
  const unconfirmedClient = createMockClient({
    verifyOtp: async () => ({
      data: {
        user: { id: "u1", email: "alex@gmail.com" } as never,
        session: { access_token: "tok" } as never,
      },
      error: null,
    }),
  });
  const unconfirmedRes = await verifyEmailOtpCode("alex@gmail.com", "654321", unconfirmedClient);
  assert.equal(unconfirmedRes.success, false);

  // Friendly error for expired OTP
  const expiredClient = createMockClient({
    verifyOtp: async () => ({
      data: { user: null, session: null },
      error: { message: "Token has expired or is invalid" },
    }),
  });
  const expiredRes = await verifyEmailOtpCode("alex@gmail.com", "654321", expiredClient);
  assert.equal(expiredRes.success, false);
  assert.match(expiredRes.error || "", /invalid or has expired/i);
});

test("resendSignupOtpCode enforces 60s cooldown and handles Supabase rate limits", async () => {
  const target = "cooldown@gmail.com";
  clearResendCooldown(target);

  let resendCalls = 0;
  const client = createMockClient({
    resend: async ({ type, email }) => {
      resendCalls += 1;
      assert.equal(type, "signup");
      assert.equal(email, target);
      return { data: {}, error: null };
    },
  });

  const first = await resendSignupOtpCode(target, client);
  assert.equal(first.success, true);
  assert.equal(first.retryAfterSeconds, 60);
  assert.equal(resendCalls, 1);
  assert.ok(getCooldownRemainingSeconds(target) > 0);

  // Immediate second resend is blocked locally during cooldown
  const second = await resendSignupOtpCode(target, client);
  assert.equal(second.success, false);
  assert.equal(resendCalls, 1);
  assert.match(second.error || "", /Please wait \d+ seconds/i);

  // Rate limit returned from server sets cooldown
  const rateLimitedTarget = "ratelimit@gmail.com";
  clearResendCooldown(rateLimitedTarget);
  const rateLimitedClient = createMockClient({
    resend: async () => ({
      data: null,
      error: { message: "For security purposes, you can only request this after 45 seconds.", status: 429 },
    }),
  });
  const rlRes = await resendSignupOtpCode(rateLimitedTarget, rateLimitedClient);
  assert.equal(rlRes.success, false);
  assert.equal(rlRes.retryAfterSeconds, 45);
  assert.match(rlRes.error || "", /wait 45 seconds/i);
});

test("mapOtpAuthError handles network, database, SMTP, and unconfirmed login errors safely", () => {
  const netErr = mapOtpAuthError(new Error("Failed to fetch"), "verify");
  assert.match(netErr.message, /Network error/i);

  const dbErr = mapOtpAuthError({ message: "Database error saving new user" }, "signup");
  assert.match(dbErr.message, /database issue/i);

  const smtpErr = mapOtpAuthError({ message: "Error sending confirmation email" }, "signup");
  assert.match(smtpErr.message, /deliver the verification email/i);

  const unconfirmedLogin = mapOtpAuthError({ message: "Email not confirmed" }, "login");
  assert.equal(unconfirmedLogin.requiresVerification, true);
  assert.match(unconfirmedLogin.message, /verify your email/i);
});
