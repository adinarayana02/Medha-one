"use client";

import React from "react";
import { useTheme } from "@/lib/theme-context";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle({
  className = "",
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
      className={`inline-flex items-center justify-center p-2 rounded-btn text-medha-secondary hover:text-medha-text hover:bg-medha-surfaceSecondary border border-medha-border transition-colors duration-150 ${className}`}
    >
      {resolvedTheme === "dark" ? (
        <Sun className="w-4 h-4 text-brand-darkOrange shrink-0" />
      ) : (
        <Moon className="w-4 h-4 text-brand-darkGrey shrink-0" />
      )}
      {showLabel && (
        <span className="text-xs font-medium ml-2">
          {resolvedTheme === "dark" ? "Light theme" : "Dark theme"}
        </span>
      )}
    </button>
  );
}
