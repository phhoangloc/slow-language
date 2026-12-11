import type { ReactNode } from "react";

export interface CardProps {
  kicker?: string;
  title?: string;
  children?: ReactNode;
  className?: string;
}

/** Surface-less card with a right and bottom rule, as in the Dashboard design. */
export function Card({ kicker, title, children, className = "" }: CardProps) {
  return (
    <section
      className={`flex flex-col gap-3 border-b border-r border-neutral-400 p-6 ${className}`}
    >
      {kicker ? (
        <span className="text-xs uppercase tracking-widest text-accent">{kicker}</span>
      ) : null}
      {title ? <h2 className="text-xl">{title}</h2> : null}
      {children}
    </section>
  );
}
