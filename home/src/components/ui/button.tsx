import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 font-sans font-normal transition-colors duration-[180ms] ease-out disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "rounded-control bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "rounded-control border border-strong text-body hover:bg-hover",
  ghost: "rounded-control bg-transparent text-muted hover:bg-hover",
  link: "bg-transparent p-0 text-link underline underline-offset-[3px] hover:text-link-hover",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-[28px] px-3 text-[14px]",
  md: "h-[36px] px-4 text-[14px]",
  lg: "h-[44px] px-5 text-[16px]",
};

/** Design buttons: primary (accent fill), secondary (outline), ghost (no border), link (underlined text). */
export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = [BASE, VARIANTS[variant], variant === "link" ? "" : SIZES[size], className]
    .filter(Boolean)
    .join(" ");
  return <button type={type} className={classes} {...rest} />;
}
