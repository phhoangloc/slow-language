"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { useEffect, useState } from "react";
import { logoutUser } from "@/lib/api/users";
import { loadProfile } from "@/lib/profile/load-profile";

type Session = "checking" | "signed-in" | "signed-out";

const CONTROL =
  "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control border border-default text-subtle transition-colors duration-[180ms] hover:bg-hover disabled:cursor-default disabled:opacity-60";

/**
 * Header session controls (FR-68). Shows nothing until the session check ends; then "Log in" when
 * signed out, or the profile icon and the log out icon when signed in.
 */
export function SessionNav() {
  const router = useRouter();
  const [session, setSession] = useState<Session>("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadProfile()
      .then((profile) => {
        if (active) setSession(profile ? "signed-in" : "signed-out");
      })
      .catch(() => {
        if (active) setSession("signed-out");
      });
    return () => {
      active = false;
    };
  }, []);

  async function logout() {
    setBusy(true);
    setError(null);
    try {
      await logoutUser();
      setSession("signed-out");
      router.replace("/");
      router.refresh();
    } catch {
      setError("Could not log out. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (session === "checking") return null;

  if (session === "signed-out") {
    return (
      <Link href="/login" className="text-sm text-link no-underline hover:text-link-hover">
        Log in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/profile" aria-label="Profile" title="Profile" className={CONTROL}>
        <User size={15} aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={logout}
        disabled={busy}
        aria-label="Log out"
        title="Log out"
        className={CONTROL}
      >
        <LogOut size={15} aria-hidden="true" />
      </button>
      {error ? (
        <p role="alert" className="text-sm text-subtle">
          {error}
        </p>
      ) : null}
    </div>
  );
}
