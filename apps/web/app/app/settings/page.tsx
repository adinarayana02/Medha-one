"use client";

import React, { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api-client";
import { supabase } from "@/lib/supabase";
import {
  User,
  Shield,
  Laptop,
  Cpu,
  Key,
  Copy,
  Check,
  Save,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Lock,
  Globe,
  Radio
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function SettingsPage() {
  const { user, updateUser, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email] = useState(user?.email || "");
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || "Senior (5+ YOE)");
  const [targetCompanies, setTargetCompanies] = useState(user?.targetCompanies || "Google, Uber, Stripe, Razorpay");
  const [preferredModel, setPreferredModel] = useState(user?.preferredModel || "anthropic/claude-3.5-sonnet");

  const [syncToken, setSyncToken] = useState(user?.syncToken || "Click Regenerate Key to create sync token");
  const [copiedToken, setCopiedToken] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      if (user.experienceLevel) setExperienceLevel(user.experienceLevel);
      if (user.targetCompanies) setTargetCompanies(user.targetCompanies);
      if (user.preferredModel) setPreferredModel(user.preferredModel);
      if (user.syncToken) setSyncToken(user.syncToken);
    }
  }, [user]);

  const handleCopyToken = () => {
    navigator.clipboard.writeText(syncToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const handleRegenerateToken = async () => {
    try {
      const res = await apiRequest<{ sync_token: string }>("/auth/desktop-sync-token", {
        method: "POST",
      });
      setSyncToken(res.sync_token);
    } catch (err: any) {
      alert(err?.message || "Failed to generate sync token.");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateUser({
        name,
        experienceLevel,
        targetCompanies,
        preferredModel,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      alert(err?.message || "Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);
    if (newPassword.length < 8) {
      setPasswordMessage({ type: "error", text: "Password must be at least 8 characters long." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: "error", text: "Passwords do not match." });
      return;
    }
    setIsSavingPassword(true);
    try {
      await apiRequest("/auth/set-password", {
        method: "POST",
        body: JSON.stringify({ new_password: newPassword }),
      });
      await supabase.auth.updateUser({ password: newPassword }).catch(() => {});
      await refreshUser();
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage({
        type: "success",
        text: "Password saved! You can now sign in with either Google Sign-In or Email & Password.",
      });
    } catch (err: any) {
      setPasswordMessage({
        type: "error",
        text: err?.message || "Failed to update password.",
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white dark:bg-[#111C2E] rounded-2xl border border-[#E8E3DA] dark:border-[#29364A] shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="orange">Settings & Sync</Badge>
            <span className="text-xs text-[#667085] dark:text-[#AAB5C5]">Single Identity Architecture</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] dark:text-white">
            Account & System Settings
          </h1>
          <p className="text-xs text-[#667085] dark:text-[#AAB5C5] mt-1">
            Configure your desktop sync credentials, AI model routing, and engineering target profile.
          </p>
        </div>

        {saveSuccess && (
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Settings saved successfully</span>
          </div>
        )}
      </div>

      {/* Electron Desktop Application Sync Section */}
      <div className="bg-[#101828] dark:bg-[#070D18] text-white rounded-2xl p-6 md:p-8 border border-[#29364A] shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F47738]/20 text-[#F47738] flex items-center justify-center shrink-0 border border-[#F47738]/30">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Electron Desktop Application Sync
                </h2>
                <span className="text-[10px] font-mono font-bold bg-[#F47738]/20 text-[#FF8A4C] px-2 py-0.5 rounded border border-[#F47738]/40">
                  v2.4
                </span>
              </div>
              <p className="text-xs text-white/70">
                Connect your native Medha-One desktop client to your active cloud account
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-500/10 px-3 py-1 rounded-md border border-emerald-500/30">
            <span className="w-2 h-2 rounded-sm bg-emerald-400" />
            <span>Zero-Duplication Gateway</span>
          </div>
        </div>

        <p className="text-xs text-white/80 leading-relaxed max-w-2xl">
          The desktop app and web portal share the exact same FastAPI backend, Supabase PostgreSQL schema, and active subscription quota. Enter this session token in your desktop client settings to link your active workspace.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
          <div className="w-full sm:flex-1 bg-black/50 border border-white/15 rounded-xl px-4 py-3 flex items-center justify-between font-mono text-xs text-emerald-300">
            <div className="flex items-center gap-2 truncate">
              <Key className="w-3.5 h-3.5 text-white/50 shrink-0" />
              <span className="truncate">{syncToken}</span>
            </div>
            <button
              onClick={handleCopyToken}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 ml-3 transition-colors flex items-center gap-1 text-[11px]"
              title="Copy Token"
            >
              {copiedToken ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-sans font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="font-sans font-medium">Copy</span>
                </>
              )}
            </button>
          </div>
          <button
            onClick={handleRegenerateToken}
            className="w-full sm:w-auto text-xs font-semibold bg-white/10 hover:bg-white/15 text-white px-4 py-3 rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-1.5 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#FF8A4C]" />
            <span>Regenerate Key</span>
          </button>
        </div>
      </div>

      {/* Profile & Career Targeting Form */}
      <form onSubmit={handleSaveProfile} className="bg-white dark:bg-[#111C2E] rounded-2xl p-6 md:p-8 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#E8E3DA] dark:border-[#29364A]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F8F7F4] dark:bg-[#182438] text-[#F47738] flex items-center justify-center border border-[#E8E3DA] dark:border-[#29364A]">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#101828] dark:text-white">Profile & Interview Calibration</h2>
              <p className="text-xs text-[#667085] dark:text-[#AAB5C5]">These parameters calibrate question difficulty and evaluation rigor</p>
            </div>
          </div>
          <Badge variant="neutral">Auto-Syncs with Resume ATS</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input
            label="Full Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#101828] dark:text-[#F5F7FA]">
              Account Email
            </label>
            <div className="relative">
              <input
                type="email"
                disabled
                value={email}
                className="w-full h-11 px-3.5 rounded-lg border border-[#E8E3DA] dark:border-[#29364A] bg-[#F8F7F4] dark:bg-[#182438] text-xs text-[#667085] dark:text-[#AAB5C5] cursor-not-allowed"
              />
              <Lock className="w-3.5 h-3.5 text-[#667085] dark:text-[#AAB5C5] absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
            <p className="text-[11px] text-[#667085] dark:text-[#AAB5C5]">Managed through Supabase Auth</p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#101828] dark:text-[#F5F7FA]">
              Experience Bracket
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-[#E8E3DA] dark:border-[#29364A] bg-white dark:bg-[#182438] text-xs text-[#101828] dark:text-[#F5F7FA] focus:outline-none focus:ring-2 focus:ring-[#F47738] focus:border-transparent transition-colors"
            >
              <option value="Student / Graduate">Student / Fresh Graduate (0 YOE)</option>
              <option value="Junior (1-2 YOE)">Junior Software Engineer (1-2 YOE)</option>
              <option value="Mid (3-5 YOE)">Mid-Level Engineer (3-5 YOE)</option>
              <option value="Senior (5+ YOE)">Senior Engineer / Lead (5+ YOE)</option>
              <option value="Staff / Principal">Staff / Principal Architect (8+ YOE)</option>
            </select>
          </div>

          <Input
            label="Target Companies & Roles"
            type="text"
            value={targetCompanies}
            onChange={(e) => setTargetCompanies(e.target.value)}
            hint="e.g. Google L5, Stripe Staff Backend, Razorpay Lead"
          />
        </div>

        {/* AI Model Routing */}
        <div className="pt-5 border-t border-[#E8E3DA] dark:border-[#29364A] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#F47738]" />
              <h3 className="text-sm font-bold text-[#101828] dark:text-white">Foundational AI Model Gateway</h3>
            </div>
            <span className="text-xs font-mono text-[#667085] dark:text-[#AAB5C5]">OpenRouter v1 Router</span>
          </div>
          <p className="text-xs text-[#667085] dark:text-[#AAB5C5]">
            Select which foundational LLM processes your code evaluations, architectural question breakdowns, and STAR behavioral reviews.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                id: "anthropic/claude-3.5-sonnet",
                name: "Claude 3.5 Sonnet",
                provider: "Anthropic",
                tag: "Recommended",
                desc: "Highest precision in coding syntax, subtle edge-case traps, and STAR behavioral depth."
              },
              {
                id: "openai/gpt-4o",
                name: "GPT-4o Omnimodel",
                provider: "OpenAI",
                tag: "Fastest Latency",
                desc: "Ultra-fast response streaming across complex system design scenarios and algorithmic math."
              },
              {
                id: "google/gemini-pro-1.5",
                name: "Gemini 1.5 Pro",
                provider: "Google DeepMind",
                tag: "2M Context",
                desc: "Massive context window ideal for ingesting whole multi-module code repositories and long logs."
              },
            ].map((m) => {
              const isSelected = preferredModel === m.id;
              const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);
    if (newPassword.length < 8) {
      setPasswordMessage({ type: "error", text: "Password must be at least 8 characters long." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: "error", text: "Passwords do not match." });
      return;
    }
    setIsSavingPassword(true);
    try {
      await apiRequest("/auth/set-password", {
        method: "POST",
        body: JSON.stringify({ new_password: newPassword }),
      });
      await supabase.auth.updateUser({ password: newPassword }).catch(() => {});
      await refreshUser();
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage({
        type: "success",
        text: "Password saved! You can now sign in with either Google Sign-In or Email & Password.",
      });
    } catch (err: any) {
      setPasswordMessage({
        type: "error",
        text: err?.message || "Failed to update password.",
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
                <div
                  key={m.id}
                  onClick={() => setPreferredModel(m.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? "border-[#F47738] bg-[#F47738]/5 dark:bg-[#F47738]/10 ring-1 ring-[#F47738]"
                      : "border-[#E8E3DA] dark:border-[#29364A] bg-[#F8F7F4]/60 dark:bg-[#182438]/60 hover:border-[#D0D5DD] dark:hover:border-[#384960]"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold text-[#101828] dark:text-white">{m.name}</p>
                      <span className="text-[10px] text-[#667085] dark:text-[#AAB5C5]">{m.provider}</span>
                    </div>
                    {isSelected ? (
                      <CheckCircle2 className="w-4 h-4 text-[#F47738] shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-sm border border-[#D0D5DD] dark:border-[#29364A]" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#667085] dark:text-[#AAB5C5] leading-relaxed mb-3">
                    {m.desc}
                  </p>
                  <span className="text-[10px] font-medium font-mono px-2 py-0.5 rounded bg-white dark:bg-[#111C2E] border border-[#E8E3DA] dark:border-[#29364A] text-[#101828] dark:text-[#F5F7FA]">
                    {m.tag}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-[#E8E3DA] dark:border-[#29364A]">
          <span className="text-xs text-[#667085] dark:text-[#AAB5C5]">
            Last updated: Today at 12:45 UTC
          </span>
          <Button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Saving Preferences...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save All Changes</span>
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Sign-In Methods & Password Security */}
      <form
        id="password"
        onSubmit={handleSetPassword}
        className="bg-white dark:bg-[#111C2E] rounded-2xl p-6 md:p-8 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8E3DA] dark:border-[#29364A]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F8F7F4] dark:bg-[#182438] text-[#F47738] flex items-center justify-center border border-[#E8E3DA] dark:border-[#29364A]">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#101828] dark:text-white">Sign-In Methods & Account Password</h2>
              <p className="text-xs text-[#667085] dark:text-[#AAB5C5]">
                Use both Google Sign-In and Email & Password on this same account
              </p>
            </div>
          </div>
          <Badge variant={user?.hasPassword ? "success" : "warning"}>
            {user?.hasPassword ? "Google + Email/Password Active" : "Google-Only (No Password Set)"}
          </Badge>
        </div>

        {passwordMessage && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-medium ${
              passwordMessage.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300"
            }`}
          >
            {passwordMessage.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input
            label={user?.hasPassword ? "New Password (min. 8 characters)" : "Create Password (min. 8 characters)"}
            type="password"
            placeholder="••••••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-[#667085] dark:text-[#AAB5C5]">
            Adding a password does not disconnect Google Sign-In.
          </span>
          <Button type="submit" disabled={isSavingPassword} className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5" />
            <span>{isSavingPassword ? "Saving..." : user?.hasPassword ? "Update Password" : "Enable Email & Password Login"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
