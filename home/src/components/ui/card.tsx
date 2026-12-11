import type { ComponentPropsWithoutRef } from "react";

/** Design card: raised paper surface, hairline border, 10px radius, 24px padding. */
export function Card({ className, ...rest }: ComponentPropsWithoutRef<"section">) {
  const classes = ["rounded-card border border-default bg-card p-6", className]
    .filter(Boolean)
    .join(" ");
  return <section className={classes} {...rest} />;
}
