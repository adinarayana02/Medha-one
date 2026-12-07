"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  Home,
  MessageSquare,
  FileText,
  Brain,
  PlaySquare,
  Laptop,
  HelpCircle,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Shield,
  Code2,
  SearchCode,
  Mic,
  Bell,
  Check,
} from "lucide-react";
import { fetchLiveUserMetrics, UserMetrics, DEFAULT_REFERENCE_METRICS } from "@/lib/user-metrics";
import { MEDHA_REFRESH_EVENT } from "@/lib/api-client";
import { notificationService, NotificationItem } from "@/services/notification.service";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout, refreshUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [metrics, setMetrics] = useState<UserMetrics>(DEFAULT_REFERENCE_METRICS);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    } else if (!isLoading && user && user.isConfirmed === false) {
      const targetEmail = user.email ? `?email=${encodeURIComponent(user.email)}` : "";
      router.replace(`/verify-email${targetEmail}`);
    } else if (!isLoading && user && typeof window !== "undefined") {
      const target = sessionStorage.getItem("medha_after_login_redirect");
      if (target) {
        sessionStorage.removeItem("medha_after_login_redirect");
        router.replace(target);
      }
    }
  }, [isLoading, user, router]);

  const syncWorkspaceState = useCallback(async () => {
    if (!user) return;
    try {
      const [m, notifRes] = await Promise.all([
        fetchLiveUserMetrics(),
        notificationService.list().catch(() => ({ notifications: [] })),
      ]);
      setMetrics(m);
      setNotifications(notifRes.notifications || []);
    } catch {
      // ignore transient poll errors
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    syncWorkspaceState();

    const onRefresh = () => {
      syncWorkspaceState();
      refreshUser();
    };
    window.addEventListener(MEDHA_REFRESH_EVENT, onRefresh);

    const interval = setInterval(syncWorkspaceState, 20000);
    return () => {
      window.removeEventListener(MEDHA_REFRESH_EVENT, onRefresh);
      clearInterval(interval);
    };
  }, [user, pathname, syncWorkspaceState, refreshUser]);

  if (isLoading || !user || user.isConfirmed === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] dark:bg-[#0B1220] text-slate-600 dark:text-slate-300 text-sm">
        Verifying authenticated workspace...
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const minutesRemaining = Math.max(0, 10 - (metrics.sessionsUsed || 0));

  const navigation: Array<{
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    exact?: boolean;
  }> = [
    { name: "Home", href: "/app", icon: Home, exact: true },
    { name: "Mock Interview", href: "/app/interview", icon: Mic },
    { name: "Question Analysis", href: "/app/analyze", icon: SearchCode },
    { name: "Coding Practice", href: "/app/coding", icon: Code2 },
    { name: "Interview sessions", href: "/app/history", icon: MessageSquare },
    { name: "Resume / Documents", href: "/app/resume", icon: FileText },
    { name: "Instructions for Medha-One", href: "/app/settings", icon: Brain },
    { name: "How to use", href: "/app#see-in-action", icon: PlaySquare },
    ...(user.role === "admin" ? [{ name: "Admin Center", href: "/app/admin", icon: Shield }] : []),
  ];

  const handleMarkRead = async (id: string) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const displayName = user.name || user.email.split("@")[0];
  const userPlan = `${user.subscriptionTier || user.plan || "free"} plan`;

  return (
    <div className="min-h-screen bg-[#F8F7F4] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row font-sans">
      <header className="lg:hidden flex items-center justify-between px-5 py-3.5 bg-white dark:bg-[#111C2E] border-b border-slate-200/80 dark:border-slate-800 sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity" title="Medha-One Home">
          <img src="/logo.png" alt="Medha-One" className="w-7 h-7 object-contain" />
          <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
            Medha-One
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#111C2E] border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 lg:static lg:h-screen lg:sticky lg:top-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full justify-between p-4 overflow-y-auto">
          <div className="space-y-6">
            <div className="flex items-center justify-between px-1 pt-1">
              <Link href="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity" title="Medha-One Home">
                <img src="/logo.png" alt="Medha-One" className="w-7 h-7 object-contain" />
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  Medha-One
                </span>
              </Link>
              {mobileMenuOpen && (
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="lg:hidden p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? "bg-[#FFF2EB] text-[#F47738] font-semibold dark:bg-orange-950/40 dark:text-orange-400"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? "text-[#F47738] dark:text-orange-400" : "text-slate-400"}`} />
                      <span>{item.name}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>

            <div className="p-3.5 rounded-2xl bg-[#FFF8F2] dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <span>AI Credits</span>
                <span className="ml-auto font-mono font-bold text-[#F47738]">
                  {metrics.creditsRemaining ?? user.creditsRemaining}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Free session</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                  {minutesRemaining} / 10 min
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 pt-1.5 border-t border-orange-200/50 dark:border-orange-900/30">
                <span className="capitalize">{userPlan}</span>
                <Link href="/app/billing" className="hover:text-[#F47738] transition-colors">
                  <ChevronDown className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="space-y-1 pt-2">
              <div className="flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <div className="flex items-center gap-3">
                  <Laptop className="w-4 h-4 text-slate-400" />
                  <span>Desktop app</span>
                </div>
                <a
                  href="/api/v1/download/desktop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#F47738]"
                >
                  Download
                </a>
              </div>

              <Link
                href="/contact"
                className="flex items-center gap-3 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <HelpCircle className="w-4 h-4 text-slate-400" />
                <span>Support</span>
              </Link>
            </div>
          </div>

          <div className="relative pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-full p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between transition-colors text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-xs">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0 leading-tight">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-slate-400 capitalize">
                    {userPlan}
                  </span>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
            </button>

            {showProfileMenu && (
              <div className="absolute bottom-16 left-0 right-0 p-2 rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 shadow-xl space-y-1 z-50">
                <Link
                  href="/app/settings"
                  onClick={() => setShowProfileMenu(false)}
                  className="block px-3 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Account Settings
                </Link>
                <Link
                  href="/app/billing"
                  onClick={() => setShowProfileMenu(false)}
                  className="block px-3 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Plans &amp; Billing
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-end gap-3 px-8 py-3.5 bg-transparent sticky top-0 z-30">
          <div className="relative">
            <button
              onClick={() => setShowNotifications((prev) => !prev)}
              className="relative p-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F47738] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 shadow-xl p-3 space-y-2 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications</span>
                  <span className="text-[10px] font-mono text-slate-400">{unreadCount} unread</span>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No notifications yet.</p>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                          n.is_read
                            ? "border-slate-100 dark:border-slate-800 opacity-70"
                            : "border-orange-200/80 dark:border-orange-900/50 bg-[#FFF8F2] dark:bg-orange-950/20"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">{n.title}</span>
                          {!n.is_read && (
                            <button
                              onClick={() => handleMarkRead(n.id)}
                              className="text-[10px] text-[#F47738] hover:underline inline-flex items-center gap-0.5 shrink-0"
                            >
                              <Check className="w-3 h-3" />
                              Read
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <ThemeToggle />
          <Link
            href="/app/interview"
            className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold shadow-2xs transition-all"
          >
            Start free session (10 min)
          </Link>
          <Link
            href="/app/billing"
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-slate-600 dark:bg-slate-700 text-white hover:bg-slate-700 dark:hover:bg-slate-600 text-xs font-semibold shadow-2xs transition-all"
          >
            Upgrade to start
          </Link>
        </header>

        <main className="flex-1 px-4 lg:px-10 py-4 lg:py-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
