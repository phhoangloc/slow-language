"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { navigation } from "@/lib/navigation";

const ICON_STROKE = 2.75;
const SMALL_SCREEN_QUERY = "(max-width: 767px)";

function subscribeToSmallScreen(onChange: () => void): () => void {
  const query = window.matchMedia(SMALL_SCREEN_QUERY);
  query.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
  };
}

function isSmallScreen(): boolean {
  return window.matchMedia(SMALL_SCREEN_QUERY).matches;
}

/** Below 768px the sidebar starts collapsed (NFR-06). Server render assumes a wide screen. */
function useIsSmallScreen(): boolean {
  return useSyncExternalStore(subscribeToSmallScreen, isSmallScreen, () => false);
}

export function Sidebar() {
  const pathname = usePathname();
  const isSmall = useIsSmallScreen();
  // null = follow the screen size; a boolean = the user has toggled the sidebar.
  const [userChoice, setUserChoice] = useState<boolean | null>(null);
  const collapsed = userChoice ?? isSmall;

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-neutral-400 transition-[width] duration-200 ${
        collapsed ? "w-[84px]" : "w-[248px]"
      }`}
    >
      <div className="flex h-[84px] shrink-0 items-center border-b border-neutral-400">
        <div className="grid h-[83px] w-[83px] shrink-0 place-items-center bg-accent font-heading text-3xl text-bg">
          A
        </div>
        {collapsed ? null : (
          <span className="pl-4 font-heading text-xl font-extrabold uppercase tracking-widest text-text">
            Admin
          </span>
        )}
      </div>

      <nav aria-label="Main" className="flex flex-col">
        {navigation.map((item) => {
          const current = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              aria-label={collapsed ? item.label : undefined}
              title={collapsed ? item.label : undefined}
              className={`flex h-14 shrink-0 items-center text-[15px] font-semibold hover:text-accent ${
                current ? "text-accent" : "text-neutral-700"
              }`}
            >
              <span className="grid h-full w-[83px] shrink-0 place-items-center">
                <Icon size={24} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </span>
              {collapsed ? null : <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col">
        <button
          type="button"
          onClick={() => {
            setUserChoice(!collapsed);
          }}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex h-14 shrink-0 cursor-pointer items-center border-t border-neutral-400 text-[15px] font-semibold text-neutral-700 hover:text-accent"
        >
          <span className="grid h-full w-[83px] shrink-0 place-items-center">
            {collapsed ? (
              <ChevronRight size={24} strokeWidth={ICON_STROKE} aria-hidden="true" />
            ) : (
              <ChevronLeft size={24} strokeWidth={ICON_STROKE} aria-hidden="true" />
            )}
          </span>
          {collapsed ? null : <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
