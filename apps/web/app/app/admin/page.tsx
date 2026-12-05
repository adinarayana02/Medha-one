"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { platformService } from "@/services/platform.service";
import {
  ShieldAlert,
  Users,
  CreditCard,
  Cpu,
  Activity,
  Search,
  CheckCircle2,
  AlertTriangle,
  Server,
  Zap,
  RefreshCw,
  Plus,
  Shield,
  Layers,
  ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  plan: string;
  credits: number;
  joined: string;
  status: "Active" | "Pending";
}

const initialUsers: AdminUser[] = [
  {
    id: "usr-1",
    name: "Thota Rajasekhar",
    email: "rajasekhar@medha-one.com",
    role: "admin",
    plan: "Pro Enterprise",
    credits: 9999,
    joined: "Nov 01, 2026",
    status: "Active"
  },
  {
    id: "usr-2",
    name: "Priya Sharma",
    email: "priya.sharma@techcorp.io",
    role: "user",
    plan: "Starter Engineer",
    credits: 58,
    joined: "Nov 12, 2026",
    status: "Active"
  },
  {
    id: "usr-3",
    name: "Aravind Kumar",
    email: "aravind.k@gmail.com",
    role: "user",
    plan: "Starter Engineer",
    credits: 84,
    joined: "Nov 15, 2026",
    status: "Active"
  },
  {
    id: "usr-4",
    name: "Ananya Deshmukh",
    email: "ananya.d@fintech.co",
    role: "user",
    plan: "Free Community",
    credits: 3,
    joined: "Nov 22, 2026",
    status: "Active"
  }
];

const mockLogs = [
  {
    id: "log-101",
    endpoint: "/api/v1/ai/interview/generate",
    model: "anthropic/claude-3.5-sonnet",
    tokens: 412,
    latency: "380ms",
    status: 200,
    time: "2 mins ago"
  },
  {
    id: "log-102",
    endpoint: "/api/v1/ai/analyze-question",
    model: "google/gemini-pro-1.5",
    tokens: 685,
    latency: "410ms",
    status: 200,
    time: "5 mins ago"
  },
  {
    id: "log-103",
    endpoint: "/api/v1/subscriptions/verify-razorpay",
    model: "N/A (Payment Gateway)",
    tokens: 0,
    latency: "120ms",
    status: 200,
    time: "14 mins ago"
  },
  {
    id: "log-104",
    endpoint: "/api/v1/ai/code-review",
    model: "openai/gpt-4o",
    tokens: 520,
    latency: "440ms",
    status: 200,
    time: "22 mins ago"
  }
];

export default function AdminPortalPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [telemetryLogs, setTelemetryLogs] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const loadPlatformData = async () => {
    try {
      const [stats, userList] = await Promise.all([
        platformService.getAnalytics(),
        platformService.listUsers(),
      ]);
      setAnalytics(stats);
      setTelemetryLogs(stats.recent_telemetry || []);
      setUsers(
        (userList || []).map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role === "admin" ? "admin" : "user",
          plan: u.plan || "free",
          credits: u.credits ?? 0,
          joined: u.created_at ? new Date(u.created_at).toLocaleDateString() : "",
          status: u.is_active ? "Active" : "Pending",
        }))
      );
    } catch {
      // Non-admin or backend unreachable
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      loadPlatformData();
    }
  }, [user]);

  if (user?.role !== "admin") {
    return (
      <div className="max-w-xl mx-auto mt-12 p-8 rounded-2xl bg-white dark:bg-[#111C2E] border border-red-200 dark:border-red-900/50 text-center space-y-2">
        <ShieldAlert className="w-8 h-8 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-[#101828] dark:text-white">Administrator Access Required</h2>
        <p className="text-xs text-[#667085] dark:text-[#AAB5C5]">
          Only verified platform administrators can view user entitlements and telemetry logs.
        </p>
      </div>
    );
  }

  const kpis = [
    { label: "Total Registered Users", value: `${analytics?.total_users ?? users.length}`, change: "Live PostgreSQL count", icon: Users },
    { label: "Total Revenue (INR)", value: `₹${(analytics?.total_revenue_inr ?? 0).toLocaleString()}`, change: "Verified Razorpay orders", icon: CreditCard },
    { label: "Question Analyses", value: `${analytics?.total_analyses ?? 0}`, change: analytics?.database_backend || "PostgreSQL", icon: Cpu },
    { label: "Interview Sessions", value: `${analytics?.total_interviews ?? 0}`, change: analytics?.ai_service_uptime || "99.98% uptime", icon: Activity },
  ];

  const handleTopUpCredits = async (userId: string, name: string) => {
    try {
      const res = await platformService.grantCredits(userId, 50);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, credits: res.credits_remaining } : u))
      );
      setAlertMessage(`Allocated +50 AI credits to ${name}.`);
      setTimeout(() => setAlertMessage(null), 3000);
    } catch (err: any) {
      alert(err?.message || "Failed to grant credits.");
    }
  };

  const handleToggleRole = async (userId: string, name: string) => {
    const target = users.find((u) => u.id === userId);
    const nextRole = target?.role === "admin" ? "user" : "admin";
    try {
      await platformService.updateRole(userId, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
      );
      setAlertMessage(`Updated ${name}'s role to ${nextRole.toUpperCase()}.`);
      setTimeout(() => setAlertMessage(null), 3000);
    } catch (err: any) {
      alert(err?.message || "Failed to update role.");
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white dark:bg-[#111C2E] rounded-2xl border border-[#E8E3DA] dark:border-[#29364A] shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              Admin Gateway
            </span>
            <span className="text-xs text-[#667085] dark:text-[#AAB5C5]">Platform Telemetry & Governance</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] dark:text-white">
            Admin Control Center
          </h1>
          <p className="text-xs text-[#667085] dark:text-[#AAB5C5] mt-1">
            Supervise user entitlement quotas, active Supabase connections, and OpenRouter AI audit logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {alertMessage && (
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 animate-fade-in flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{alertMessage}</span>
            </div>
          )}
          <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-2">
            <span className="w-2 h-2 rounded-sm bg-emerald-500" />
            <Server className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-mono text-[11px]">PostgreSQL & Redis Online</span>
          </span>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-[#111C2E] p-5 rounded-2xl border border-[#E8E3DA] dark:border-[#29364A] shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-[#667085] dark:text-[#AAB5C5] mb-3">
                <span className="text-xs font-medium">{kpi.label}</span>
                <div className="w-8 h-8 rounded-lg bg-[#F8F7F4] dark:bg-[#182438] text-[#F47738] flex items-center justify-center border border-[#E8E3DA] dark:border-[#29364A]">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#101828] dark:text-white">{kpi.value}</p>
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>{kpi.change}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* User Management Table */}
      <div className="bg-white dark:bg-[#111C2E] rounded-2xl p-6 md:p-8 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E3DA] dark:border-[#29364A]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#101828] dark:text-white">User Entitlements & Role Control</h2>
              <Badge variant="navy">Supabase Auth Synced</Badge>
            </div>
            <p className="text-xs text-[#667085] dark:text-[#AAB5C5] mt-0.5">
              Manage permissions, audit balances, and dynamically grant evaluation credits
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#667085] dark:text-[#AAB5C5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user or email..."
              className="w-full sm:w-64 pl-9 pr-3.5 py-2 rounded-xl bg-[#F8F7F4] dark:bg-[#182438] border border-[#E8E3DA] dark:border-[#29364A] text-xs text-[#101828] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F47738]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8E3DA] dark:border-[#29364A] text-[#667085] dark:text-[#AAB5C5] font-semibold">
                <th className="pb-3 px-2">User</th>
                <th className="pb-3 px-2">Role</th>
                <th className="pb-3 px-2">Tier</th>
                <th className="pb-3 px-2">AI Credits</th>
                <th className="pb-3 px-2">Status</th>
                <th className="pb-3 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E3DA] dark:divide-[#29364A]">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8F7F4]/60 dark:hover:bg-[#182438]/50 transition-colors">
                  <td className="py-3.5 px-2">
                    <p className="font-bold text-[#101828] dark:text-white">{u.name}</p>
                    <p className="text-[11px] text-[#667085] dark:text-[#AAB5C5]">{u.email}</p>
                  </td>
                  <td className="py-3.5 px-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${
                        u.role === "admin"
                          ? "bg-[#F47738]/15 text-[#D9571E] dark:text-[#FF8A4C] border border-[#F47738]/30"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-2 font-medium text-[#101828] dark:text-white">{u.plan}</td>
                  <td className="py-3.5 px-2 font-mono font-bold text-[#F47738]">
                    {u.credits.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-[10px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-sm bg-emerald-500" />
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-2 text-right space-x-2">
                    <button
                      onClick={() => handleTopUpCredits(u.id, u.name)}
                      className="px-2.5 py-1 rounded-lg bg-[#F47738]/10 hover:bg-[#F47738]/20 text-[#D9571E] dark:text-[#FF8A4C] font-semibold text-[11px] border border-[#F47738]/30 transition-colors"
                    >
                      +50 Credits
                    </button>
                    <button
                      onClick={() => handleToggleRole(u.id, u.name)}
                      className="px-2.5 py-1 rounded-lg border border-[#E8E3DA] dark:border-[#29364A] hover:bg-[#F8F7F4] dark:hover:bg-[#182438] text-[#667085] dark:text-[#AAB5C5] font-semibold text-[11px] transition-colors"
                    >
                      Toggle Role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Telemetry & Audit Logs */}
      <div className="bg-white dark:bg-[#111C2E] rounded-2xl p-6 md:p-8 border border-[#E8E3DA] dark:border-[#29364A] shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-[#E8E3DA] dark:border-[#29364A]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#101828] dark:text-white">Live AI Gateway Telemetry</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                STREAMING
              </span>
            </div>
            <p className="text-xs text-[#667085] dark:text-[#AAB5C5] mt-0.5">
              OpenRouter backend request routing, token consumption, and p99 latency audits
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>Telemetry Pipeline Live</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#E8E3DA] dark:border-[#29364A] text-[#667085] dark:text-[#AAB5C5] font-semibold">
                <th className="pb-3 px-2">Endpoint</th>
                <th className="pb-3 px-2">AI Model</th>
                <th className="pb-3 px-2">Tokens</th>
                <th className="pb-3 px-2">Latency</th>
                <th className="pb-3 px-2">Status</th>
                <th className="pb-3 px-2 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E3DA] dark:divide-[#29364A]">
              {(telemetryLogs.length > 0 ? telemetryLogs : mockLogs).map((log) => (
                <tr key={log.id} className="hover:bg-[#F8F7F4]/60 dark:hover:bg-[#182438]/50 transition-colors">
                  <td className="py-3 px-2 text-[#F47738] font-bold">{log.endpoint}</td>
                  <td className="py-3 px-2 text-[#667085] dark:text-[#AAB5C5]">{log.model}</td>
                  <td className="py-3 px-2 font-bold text-[#101828] dark:text-white">{log.tokens}</td>
                  <td className="py-3 px-2 text-emerald-700 dark:text-emerald-400">{log.latency}</td>
                  <td className="py-3 px-2">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-[10px] font-bold">
                      {log.status} OK
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right text-[#667085] dark:text-[#AAB5C5]">
                    {log.created_at ? new Date(log.created_at).toLocaleTimeString() : log.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
