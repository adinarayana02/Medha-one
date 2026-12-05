"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/lib/auth-context";
import { Menu, X, ArrowRight, User as UserIcon, Download } from "lucide-react";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Features", href: "/#features" },
    { name: "How it Works", href: "/#how-it-works" },
    { name: "Pricing", href: "/pricing" },
  ];

  return (
    <>
      {/* Top Notice Bar */}
      <div className="bg-brand-navy text-white text-xs py-2 px-4 text-center font-medium border-b border-white/10 flex items-center justify-center gap-2 relative z-50">
        <span className="bg-brand-orange text-white text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider">
          Launch Offer
        </span>
        <span className="text-white/90">
          Get 20% off on all annual plans with code <strong className="text-brand-orange font-mono">MEDHA20</strong>
        </span>
        <Link href="/pricing" className="text-brand-orange hover:text-white underline ml-1 inline-flex items-center gap-1">
          <span>Claim Offer</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <header
        className={`sticky top-0 left-0 right-0 z-40 h-[72px] transition-all duration-200 border-b ${
          scrolled
            ? "bg-medha-surface/95 dark:bg-medha-surface/95 backdrop-blur-md border-medha-border shadow-subtle"
            : "bg-medha-bg/90 dark:bg-medha-bg/90 backdrop-blur-sm border-medha-border/60"
        }`}
      >
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between">
          {/* Left: MEDHA-ONE Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-md bg-white p-1 border border-brand-orange/30 shadow-subtle flex items-center justify-center overflow-hidden transition-transform duration-150 group-hover:scale-105 shrink-0">
              <img src="/logo.png" alt="Medha-One Official Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-extrabold text-xl tracking-tight text-medha-text leading-none">
                MEDHA<span className="text-brand-orange">-ONE</span>
              </span>
              <span className="text-[9px] uppercase font-bold tracking-widest text-medha-muted mt-0.5">
                AI Interview Copilot
              </span>
            </div>
          </Link>

          {/* Center: Reference Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-[14px] font-medium text-medha-secondary hover:text-medha-text transition-colors duration-150 tracking-tight"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right: Theme Selector & Action CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />

            <a
              href="/download"
              className="h-9 px-3.5 rounded-btn bg-brand-navy hover:bg-medha-surfaceSecondary dark:bg-brand-orange dark:hover:bg-brand-burnt text-white dark:text-brand-navy text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-subtle transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>

            {user ? (
              <Link
                href="/app"
                className="h-9 px-3 rounded-btn border border-medha-border bg-medha-surface hover:bg-medha-surfaceSecondary text-[12px] font-medium text-medha-text inline-flex items-center gap-2 transition-colors"
                title={`Signed in as ${user.email}`}
              >
                <UserIcon className="w-3.5 h-3.5 text-brand-orange" />
                <span className="max-w-[120px] truncate font-semibold">{user.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-brand-orange/10 text-brand-orange">
                  {user.creditsRemaining} cr
                </span>
              </Link>
            ) : !isLoading ? (
              <>
                <Link
                  href="/login"
                  className="h-9 px-4 rounded-btn border border-medha-border hover:border-brand-orange bg-medha-surface hover:bg-brand-orange/5 text-[13px] font-medium text-medha-text hover:text-brand-orange transition-all duration-150 inline-flex items-center justify-center"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="h-9 px-4 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-[13px] font-semibold transition-all duration-150 inline-flex items-center justify-center shadow-subtle"
                >
                  Get Started
                </Link>
              </>
            ) : null}
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-medha-secondary hover:text-medha-text rounded-btn hover:bg-medha-surfaceSecondary transition-colors"
              aria-label="Toggle Navigation Drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-medha-surface border-b border-medha-border px-5 py-4 space-y-3 shadow-card animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-medha-secondary hover:text-medha-text"
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-3 border-t border-medha-border flex flex-col gap-2.5">
              <a
                href="/download"
                onClick={() => setMobileMenuOpen(false)}
                className="h-10 rounded-btn bg-brand-navy dark:bg-brand-orange text-white dark:text-brand-navy text-center py-2 text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </a>
              {user ? (
                <Link
                  href="/app"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-btn bg-medha-surfaceSecondary text-xs"
                >
                  <span className="font-semibold text-medha-text truncate">{user.name}</span>
                  <span className="font-mono text-[11px] text-brand-orange">{user.creditsRemaining} credits</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="h-10 rounded-btn border border-medha-border text-center py-2 text-sm font-medium text-medha-text hover:text-brand-orange flex items-center justify-center"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="h-10 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-center py-2 text-sm font-semibold flex items-center justify-center"
                  >
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
