import type { ReactNode } from "react";

export interface HeaderProps {
  title: string;
  actions?: ReactNode;
}

/** Page title bar. The title is the page's only h1. */
export function Header({ title, actions }: HeaderProps) {
  return (
    <header className="flex h-[84px] shrink-0 items-center gap-4 border-b border-neutral-400 px-6">
      <h1 className="text-3xl">{title}</h1>
      {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
    </header>
  );
}
