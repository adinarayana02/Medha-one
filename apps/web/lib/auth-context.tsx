"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { apiRequest } from "@/lib/api-client";
import { mapOtpAuthError, normalizeEmail } from "@/lib/auth-validation";
import {
  isSupabaseUserVerified,
  resendSignupOtpCode,
  signUpWithEmailOtp,
  verifyEmailOtpCode,
} from "@/services/otp.service";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  plan: "free" | "starter" | "pro";
  subscriptionTier?: "Free" | "Starter" | "Pro";
  creditsRemaining: number;
  creditsTotal: number;
  createdAt: string;
  targetRole?: string;
  experienceLevel?: string;
  targetCompanies?: string;
  preferredModel?: string;
  preferredLanguages?: string[];
  desiMode?: boolean;
  syncToken?: string | null;
  hasPassword?: boolean;
  isConfirmed?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (
    email: string,
    password?: string
  ) => Promise<{ success: boolean; error?: string; requiresVerification?: boolean; email?: string }>;
  register: (
    name: string,
    email: string,
    password?: string
  ) => Promise<{
    success: boolean;
    error?: string;
    needsEmailConfirmation?: boolean;
    email?: string;
    maskedEmail?: string;
  }>;
  verifyEmailOtp: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  resendVerificationOtp: (
    email: string
  ) => Promise<{ success: boolean; message?: string; retryAfterSeconds?: number; error?: string }>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
  updateSubscription: (plan: "free" | "starter" | "pro") => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapBackendUser(data: any): User {
  const plan = ((data.plan || "free") as string).toLowerCase() as "free" | "starter" | "pro";
  const tier = plan === "pro" ? "Pro" : plan === "starter" ? "Starter" : "Free";
  return {
    id: data.id,
    name: data.name || data.full_name || (data.email ? data.email.split("@")[0] : "Engineer"),
    email: data.email || "",
    role: data.role === "admin" ? "admin" : "user",
    plan,
    subscriptionTier: tier,
    creditsRemaining: data.credits_remaining ?? 25,
    creditsTotal: data.credits_total ?? 25,
    createdAt: data.created_at || new Date().toISOString(),
    targetRole: data.target_role || "Software Engineer",
    experienceLevel: data.experience_level || "Mid-Level",
    targetCompanies: data.target_companies || "Google, Stripe, Razorpay",
    preferredModel: data.preferred_model || "anthropic/claude-3.5-sonnet",
    preferredLanguages: Array.isArray(data.preferred_languages)
      ? data.preferred_languages
      : ["Python", "TypeScript"],
    desiMode: Boolean(data.desi_mode),
    syncToken: data.sync_token || null,
    hasPassword: Boolean(data.has_password),
    isConfirmed: data.is_verified !== undefined ? Boolean(data.is_verified) : true,
  };
}

function mapSupabaseUser(sbUser: any): User {
  const meta = sbUser.user_metadata || {};
  const email = sbUser.email || "";
  const name = meta.name || meta.full_name || email.split("@")[0] || "Engineer";
  const plan = ((meta.plan || "free") as string).toLowerCase() as "free" | "starter" | "pro";
  const subscriptionTier = plan === "pro" ? "Pro" : plan === "starter" ? "Starter" : "Free";

  return {
    id: sbUser.id,
    name,
    email,
    role: "user",
    plan,
    subscriptionTier,
    creditsRemaining: meta.credits ?? 25,
    creditsTotal: meta.credits ?? 25,
    createdAt: sbUser.created_at || new Date().toISOString(),
    targetRole: meta.targetRole || "Software Engineer",
    isConfirmed: Boolean(sbUser.confirmed_at || sbUser.email_confirmed_at),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const applyAuthenticatedUser = (accessToken: string, backendUser: any): User => {
    const mapped = mapBackendUser(backendUser);
    localStorage.setItem("medha_token", accessToken);
    localStorage.setItem("medha_user", JSON.stringify(mapped));
    setToken(accessToken);
    setUser(mapped);
    return mapped;
  };

  const syncWithBackend = async (accessToken: string): Promise<User | null> => {
    try {
      localStorage.setItem("medha_token", accessToken);
      setToken(accessToken);
      const profile = await apiRequest("/users/me");
      const mapped = mapBackendUser(profile);
      if (mapped.isConfirmed === false) {
        localStorage.removeItem("medha_token");
        localStorage.removeItem("medha_user");
        setToken(null);
        setUser(mapped);
        return mapped;
      }
      setUser(mapped);
      localStorage.setItem("medha_user", JSON.stringify(mapped));
      return mapped;
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) {
        const isUnverifiedError =
          err?.status === 403 &&
          typeof err?.message === "string" &&
          err.message.includes("EMAIL_NOT_VERIFIED");
        const {
          data: { session },
        } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }));
        if (isUnverifiedError || !session?.access_token) {
          localStorage.removeItem("medha_token");
          localStorage.removeItem("medha_user");
          setToken(null);
          setUser(null);
        }
      }
      return null;
    }
  };

  const refreshUser = async () => {
    const activeToken =
      (typeof window !== "undefined" ? localStorage.getItem("medha_token") : null) || token;
    if (!activeToken) return;
    await syncWithBackend(activeToken);
  };

  useEffect(() => {
    const initSession = async () => {
      try {
        let activeToken: string | null = null;
        if (typeof window !== "undefined") {
          const cachedToken = localStorage.getItem("medha_token");
          const cachedUser = localStorage.getItem("medha_user");
          if (cachedToken) {
            setToken(cachedToken);
            activeToken = cachedToken;
          }
          if (cachedUser) {
            try {
              const parsed = JSON.parse(cachedUser);
              if (parsed?.isConfirmed !== false) {
                setUser(parsed);
              } else {
                localStorage.removeItem("medha_user");
              }
            } catch {
              localStorage.removeItem("medha_user");
            }
          }
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.access_token) {
          if (session.user && !isSupabaseUserVerified(session.user)) {
            await supabase.auth.signOut().catch(() => {});
            localStorage.removeItem("medha_token");
            localStorage.removeItem("medha_user");
            setToken(null);
            setUser(null);
          } else {
            const synced = await syncWithBackend(session.access_token);
            if (!synced && session.user && isSupabaseUserVerified(session.user)) {
              const fallback = mapSupabaseUser(session.user);
              setUser(fallback);
              localStorage.setItem("medha_user", JSON.stringify(fallback));
            }
          }
        } else if (activeToken) {
          await syncWithBackend(activeToken);
        }
      } catch (err) {
        console.warn("Session init error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.access_token) {
        await syncWithBackend(session.access_token);
        if (
          event === "SIGNED_IN" &&
          typeof window !== "undefined" &&
          window.location.search.includes("code=") &&
          !window.location.pathname.startsWith("/app") &&
          !window.location.pathname.startsWith("/reset-password")
        ) {
          const target = sessionStorage.getItem("medha_after_login_redirect") || "/app";
          sessionStorage.removeItem("medha_after_login_redirect");
          router.replace(target);
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setToken(null);
        if (typeof window !== "undefined") {
          localStorage.removeItem("medha_user");
          localStorage.removeItem("medha_token");
        }
      }
    });

    const onStorageChange = (e: StorageEvent) => {
      if (e.key === "medha_token" && !e.newValue) {
        setToken(null);
        setUser(null);
      } else if ((e.key === "medha_token" || e.key === "medha_user") && e.newValue) {
        const nextToken = localStorage.getItem("medha_token");
        const nextUserRaw = localStorage.getItem("medha_user");
        if (nextToken) setToken(nextToken);
        if (nextUserRaw) {
          try {
            setUser(JSON.parse(nextUserRaw));
          } catch {
            // ignore
          }
        }
      }
    };

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        const currentToken = localStorage.getItem("medha_token");
        if (currentToken) {
          syncWithBackend(currentToken);
        }
      }
    };

    window.addEventListener("storage", onStorageChange);
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("storage", onStorageChange);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, []);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      if (!password) {
        return { success: false, error: "Password is required." };
      }
      const cleanEmail = normalizeEmail(email);

      // 1. Try FastAPI backend login first
      let backendError = "";
      let backendStatus: number | undefined;
      try {
        const res = await apiRequest<{ access_token: string; user: any }>("/auth/login", {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({ email: cleanEmail, password }),
        });
        if (res.user?.is_verified === false) {
          return {
            success: false,
            requiresVerification: true,
            email: cleanEmail,
            error: "Please verify your email address with the 6-digit code sent to your inbox.",
          };
        }
        if (res.access_token && res.user) {
          applyAuthenticatedUser(res.access_token, res.user);
          return { success: true };
        }
        if (res.access_token) {
          await syncWithBackend(res.access_token);
          return { success: true };
        }
      } catch (err: any) {
        backendError = err?.message || "";
        backendStatus = err?.status;
      }

      if (backendStatus === 403 && backendError.includes("EMAIL_NOT_VERIFIED")) {
        return {
          success: false,
          requiresVerification: true,
          email: cleanEmail,
          error: "Please verify your email address with the 6-digit code sent to your inbox.",
        };
      }
      if (backendError.toLowerCase().includes("disabled")) {
        return { success: false, error: backendError };
      }

      // 2. Fallback to Supabase Auth (supports OTP-registered and Supabase-managed accounts)
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        const mapped = mapOtpAuthError(error, "login");
        if (mapped.requiresVerification) {
          return {
            success: false,
            requiresVerification: true,
            email: cleanEmail,
            error: mapped.message,
          };
        }
        if (backendError.startsWith("NO_LOCAL_PASSWORD:")) {
          return {
            success: false,
            error: backendError.replace("NO_LOCAL_PASSWORD:", "").trim(),
          };
        }
        return {
          success: false,
          error: mapped.message || backendError || "Invalid email or password combination.",
        };
      }

      if (!data.session?.access_token || !data.user || !isSupabaseUserVerified(data.user)) {
        await supabase.auth.signOut().catch(() => {});
        return {
          success: false,
          requiresVerification: true,
          email: cleanEmail,
          error: "Please verify your email address with the 6-digit code sent to your inbox.",
        };
      }

      const synced = await syncWithBackend(data.session.access_token);
      if (!synced && data.user) {
        const mapped = mapSupabaseUser(data.user);
        setUser(mapped);
        localStorage.setItem("medha_user", JSON.stringify(mapped));
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Authentication failed." };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password?: string) => {
    setIsLoading(true);
    try {
      if (!password) {
        return { success: false, error: "Password is required." };
      }
      return await signUpWithEmailOtp(name, email, password);
    } catch (err: any) {
      return { success: false, error: err.message || "Registration failed." };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmailOtp = async (email: string, otp: string) => {
    setIsLoading(true);
    try {
      const result = await verifyEmailOtpCode(email, otp);
      if (!result.success || !result.user || !isSupabaseUserVerified(result.user) || !result.session?.access_token) {
        return { success: false, error: result.error || "Invalid or expired verification code." };
      }

      const synced = await syncWithBackend(result.session.access_token);
      if (!synced) {
        const mapped = mapSupabaseUser(result.user);
        if (!mapped.isConfirmed) {
          return { success: false, error: "Email verification could not be confirmed." };
        }
        localStorage.setItem("medha_token", result.session.access_token);
        localStorage.setItem("medha_user", JSON.stringify(mapped));
        setToken(result.session.access_token);
        setUser(mapped);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || "Verification failed." };
    } finally {
      setIsLoading(false);
    }
  };

  const resendVerificationOtp = async (email: string) => {
    return resendSignupOtpCode(email);
  };

  const loginWithGoogle = async () => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_APP_URL || "https://medha-one.vercel.app";
    const redirectUrl = `${origin}/app`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
        queryParams: { access_type: "offline", prompt: "consent" },
      },
    });
    if (error) {
      throw new Error(error.message);
    }
  };

  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
      await supabase.auth.signOut().catch(() => {});
    } finally {
      setUser(null);
      setToken(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("medha_user");
        localStorage.removeItem("medha_token");
        localStorage.removeItem("medha_one_supabase_auth");
      }
      router.push("/login");
    }
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) return;
    const res = await apiRequest<{ profile: any }>("/users/me", {
      method: "PATCH",
      body: JSON.stringify({
        name: data.name,
        target_role: data.targetRole,
        experience_level: data.experienceLevel,
        preferred_languages: data.preferredLanguages,
        target_companies: data.targetCompanies,
        preferred_model: data.preferredModel,
      }),
    });
    if (res.profile) {
      const mapped = mapBackendUser(res.profile);
      setUser(mapped);
      localStorage.setItem("medha_user", JSON.stringify(mapped));
    }
  };

  const updateSubscription = async (newPlan: "free" | "starter" | "pro") => {
    if (!user) return;
    await refreshUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        verifyEmailOtp,
        resendVerificationOtp,
        loginWithGoogle,
        logout,
        refreshUser,
        updateUser,
        updateSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
