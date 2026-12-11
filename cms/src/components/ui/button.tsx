import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "text-accent hover:bg-accent-100 active:bg-accent-200",
  secondary: "text-neutral-700 hover:text-accent hover:bg-neutral-200 active:bg-neutral-300",
  ghost: "text-accent hover:bg-accent-100 active:bg-accent-200",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = [
    "inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold",
    "bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45",
    variantClasses[variant],
    className,
  ].join(" ");

  return <button type={type} className={classes} {...rest} />;
}
