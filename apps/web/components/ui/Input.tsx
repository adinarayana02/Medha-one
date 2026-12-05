"use client";

import React, { forwardRef } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className = "", id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full space-y-1.5 text-left font-sans">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-medha-text">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-medha-muted">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full h-[46px] rounded-btn bg-medha-surface border text-sm text-medha-text placeholder:text-medha-muted transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange disabled:opacity-50 disabled:bg-medha-surfaceSecondary disabled:cursor-not-allowed ${
              leftIcon ? "pl-10" : "pl-3.5"
            } ${rightIcon ? "pr-10" : "pr-3.5"} ${
              error ? "border-[#D92D20] focus:ring-red-500/20 focus:border-[#D92D20]" : "border-medha-border hover:border-medha-borderStrong"
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3.5 flex items-center text-medha-muted">
              {rightIcon}
            </div>
          )}
        </div>
        {error ? (
          <p className="text-[12px] text-[#D92D20] font-medium leading-none pt-0.5">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-medha-muted leading-none pt-0.5">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
