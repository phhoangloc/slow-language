import Link from "next/link";
import { Wordmark } from "@/components/ui/wordmark";
import { SessionNav } from "@/components/layout/session-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";

/**
 * Site header: the wordmark linking to the home page, the session controls (FR-68) and the theme
 * toggle (FR-28, FR-29).
 */
export function SiteHeader() {
  return (
    <header className="fixed top-0 z-40 flex w-full flex-wrap items-center justify-between gap-4 px-6 pt-7 pb-5 sm:px-10">
      <Link href="/" className="no-underline">
        <Wordmark />
      </Link>
      <div className="flex items-center gap-3">
        <SessionNav />
        <ThemeToggle />
      </div>
    </header>
  );
}
