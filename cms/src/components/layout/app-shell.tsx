"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SessionGuard } from "@/components/auth/session-guard";
import { titleForPath } from "@/lib/navigation";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

/** Sidebar and header shared by every CMS page (FR-12). */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // The sign-in page is shown alone, without the sidebar and header (FR-25).
  if (pathname === "/login") return <>{children}</>;

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={titleForPath(pathname)} />
        <main className="flex min-w-0 flex-1 flex-col">
          <SessionGuard>{children}</SessionGuard>
        </main>
      </div>
    </div>
  );
}
