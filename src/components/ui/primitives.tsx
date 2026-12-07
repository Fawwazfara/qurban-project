import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "accent" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-ink text-card hover:bg-[#332d25] border border-transparent shadow-subtle",
      accent:
        "bg-terracotta text-card hover:bg-terracotta-hover border border-transparent shadow-subtle",
      secondary:
        "bg-raised text-ink hover:bg-[#e7dfd2] border border-hairline-strong",
      ghost:
        "bg-transparent text-ink-secondary hover:bg-raised hover:text-ink border border-transparent",
      danger:
        "bg-status-negativeBg text-status-negative hover:bg-[#f6d9d7] border border-status-negative/20",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-[13px]",
      md: "h-9 px-4 text-[14px]",
      lg: "h-11 px-5 text-[15px]",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-control font-medium transition-[background-color,color,border-color,transform] duration-150 ease-unslop active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-hairline bg-card shadow-[0_1px_3px_rgba(31,27,22,0.06)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-9 w-full rounded-control border border-hairline-strong bg-card px-3 text-[14px] text-ink placeholder:text-ink-muted transition-colors duration-150 ease-unslop focus:border-terracotta focus:outline-none",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-9 w-full rounded-control border border-hairline-strong bg-card px-3 text-[14px] text-ink transition-colors duration-150 ease-unslop focus:border-terracotta focus:outline-none",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[84px] w-full rounded-control border border-hairline-strong bg-card p-3 text-[14px] text-ink placeholder:text-ink-muted transition-colors duration-150 ease-unslop focus:border-terracotta focus:outline-none",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

/**
 * Signature detail: Tracking stamp badge in mono type with a 6px solid status dot.
 */
export function TrackingBadge({
  code,
  tone = "neutral",
  className,
}: {
  code: string;
  tone?: "neutral" | "accent" | "positive" | "warning" | "negative";
  className?: string;
}) {
  const dotColors = {
    neutral: "bg-ink-muted",
    accent: "bg-terracotta",
    positive: "bg-status-positive",
    warning: "bg-status-warning",
    negative: "bg-status-negative",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-tag border border-hairline-strong bg-raised px-2 py-0.5 font-mono text-[12px] leading-4 text-ink tabular-nums",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotColors[tone])} />
      {code}
    </span>
  );
}

export function StatusPill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "positive" | "warning" | "negative" | "accent";
}) {
  const styles = {
    neutral: "bg-raised text-ink-secondary border-hairline",
    positive: "bg-status-positiveBg text-status-positive border-status-positive/15",
    warning: "bg-status-warningBg text-status-warning border-status-warning/15",
    negative: "bg-status-negativeBg text-status-negative border-status-negative/15",
    accent: "bg-terracotta-soft text-terracotta border-terracotta/15",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-tag border px-2 py-0.5 text-[12px] font-medium leading-4",
        styles[tone]
      )}
    >
      {label}
    </span>
  );
}

