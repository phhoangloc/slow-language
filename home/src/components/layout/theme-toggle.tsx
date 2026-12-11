"use client";

import { Moon, Sun } from "lucide-react";
import { useState } from "react";

/**
 * Switches the light and dark theme (FR-29). The theme is set as `data-theme` on <html>;
 * nothing is stored, so a reload returns to the light theme (A-26).
 */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  function toggle() {
    // Read the current theme from the DOM, not from state, so two quick clicks cannot race.
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    setDark(next === "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control border border-default text-subtle transition-colors duration-[180ms] hover:bg-hover"
    >
      {dark ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
    </button>
  );
}
