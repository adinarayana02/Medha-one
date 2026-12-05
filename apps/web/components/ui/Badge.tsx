import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "orange" | "navy" | "neutral" | "success" | "warning" | "error" | "info" | "outline";
  size?: "sm" | "md";
  dot?: boolean;
}

export function Badge({
  children,
  variant = "orange",
  size = "md",
  dot = false,
  className = "",
  ...props
}: BadgeProps) {
  const sizeClasses = {
    sm: "text-[11px] px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  const variantClasses = {
    // Signature Orange
    orange:
      "bg-brand-orange/10 text-brand-orange dark:bg-brand-orange/15 dark:text-brand-darkOrange border border-brand-orange/20",
    // Midnight Navy
    navy:
      "bg-brand-navy text-white dark:bg-white dark:text-brand-navy border border-transparent",
    // Neutral
    neutral:
      "bg-medha-surfaceSecondary text-medha-secondary border border-medha-border",
    // Success #16845B
    success:
      "bg-emerald-50 text-[#16845B] dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800",
    // Error #D92D20
    error:
      "bg-red-50 text-[#D92D20] dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-800",
    // Warning #B7791F
    warning:
      "bg-amber-50 text-[#B7791F] dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800",
    // Info #2563EB
    info:
      "bg-blue-50 text-[#2563EB] dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-800",
    // Outline
    outline:
      "bg-transparent text-medha-text border border-medha-borderStrong",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-md tracking-tight select-none ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-sm ${
            variant === "orange" ? "bg-brand-orange" :
            variant === "success" ? "bg-[#16845B]" :
            variant === "error" ? "bg-[#D92D20]" :
            variant === "warning" ? "bg-[#B7791F]" : "bg-current"
          }`}
        />
      )}
      {children}
    </span>
  );
}
