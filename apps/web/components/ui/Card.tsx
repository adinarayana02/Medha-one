import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "interactive";
  padding?: "none" | "sm" | "md" | "lg";
}

export function Card({
  children,
  variant = "default",
  padding = "md",
  className = "",
  ...props
}: CardProps) {
  const paddingClasses = {
    none: "",
    sm: "p-4",
    md: "p-5 sm:p-6", // 20-24px exact specification
    lg: "p-6 sm:p-8",
  };

  const variantClasses = {
    default:
      "bg-medha-surface border border-medha-border rounded-card shadow-subtle",
    elevated:
      "bg-medha-surfaceElevated border border-medha-border rounded-card shadow-card",
    interactive:
      "bg-medha-surface border border-medha-border hover:border-brand-orange/40 rounded-card shadow-subtle hover:shadow-cardHover transition-all duration-200 cursor-pointer",
  };

  return (
    <div
      className={`${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className = "",
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
      <div className="space-y-0.5">
        <h3 className="text-base font-bold text-medha-text tracking-tight font-heading">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-medha-secondary">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
