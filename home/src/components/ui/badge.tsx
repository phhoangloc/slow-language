import type { ComponentPropsWithoutRef } from "react";

export type BadgeTone = "accent" | "info" | "neutral";

const TONES: Record<BadgeTone, string> = {
  accent: "bg-accent-soft text-accent",
  info: "bg-info-soft text-info",
  neutral: "bg-hover text-muted",
};

/** Design badge: small monospace label, 3px radius. */
export function Badge({
  tone = "neutral",
  className,
  ...rest
}: ComponentPropsWithoutRef<"span"> & { tone?: BadgeTone }) {
  const classes = [
    "inline-flex h-5 items-center rounded-badge px-2 font-mono text-[11px] leading-none",
    TONES[tone],
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <span className={classes} {...rest} />;
}
