"use client";

import React, { forwardRef } from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "tertiary" | "destructive" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    // Exact sizing rules: 44-48px height for md/lg, 8px radius
    const sizeClasses = {
      sm: "h-9 px-3.5 text-xs rounded-btn gap-1.5",
      md: "h-11 px-5 text-sm rounded-btn gap-2",
      lg: "h-12 px-6 text-sm font-semibold rounded-btn gap-2.5",
    };

    const variantClasses = {
      // Primary: Signature Orange background, white text, 8px radius, subtle hover
      primary:
        "bg-brand-orange hover:bg-brand-burnt text-white font-medium shadow-subtle hover:shadow transition-colors duration-150 border border-transparent disabled:opacity-50",
      // Secondary: Surface background, Navy text, neutral border
      secondary:
        "bg-medha-surface hover:bg-medha-surfaceSecondary text-medha-text border border-medha-border hover:border-medha-borderStrong font-medium shadow-subtle transition-colors duration-150 disabled:opacity-50",
      // Tertiary: Transparent background, Navy in light mode, soft white in dark mode
      tertiary:
        "bg-transparent hover:bg-medha-surfaceSecondary text-medha-text font-medium transition-colors duration-150 disabled:opacity-50",
      // Destructive: Semantic red
      destructive:
        "bg-[#D92D20] hover:bg-[#B42318] text-white font-medium shadow-subtle transition-colors duration-150 disabled:opacity-50",
      // Ghost / Outline aliases
      ghost:
        "bg-transparent hover:bg-medha-surfaceSecondary text-medha-secondary hover:text-medha-text transition-colors duration-150",
      outline:
        "bg-transparent border border-medha-border hover:border-brand-orange text-medha-text hover:text-brand-orange transition-colors duration-150",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center font-sans tracking-tight focus:outline-none focus:ring-2 focus:ring-brand-orange/30 disabled:cursor-not-allowed select-none transition-all duration-150 ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : leftIcon ? (
          <span className="shrink-0">{leftIcon}</span>
        ) : null}

        <span>{children}</span>

        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";
