import type { ReactNode } from "react";

export type BadgeVariant = "accent" | "accent-2" | "neutral" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  accent: "bg-accent-200 text-accent-800 border border-accent-300",
  "accent-2": "bg-accent-2-300 text-accent-2-900 border border-transparent",
  neutral: "bg-neutral-300 text-neutral-800 border border-transparent",
  outline: "bg-transparent text-neutral-600 border border-neutral-500",
};

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

export function Badge({ variant = "neutral", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}
