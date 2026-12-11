"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { refresh } from "@/lib/api/auth";
import { isSessionRejected } from "@/lib/auth/session-guard";

/**
 * Second line of the CMS guard (FR-56). On page load it asks the backend to refresh the session.
 * A rejected session goes to `/login`. Children always render, so Next.js instant navigation can
 * validate the page segment; the check runs in the background and never hides the page.
 */
export function SessionGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    refresh().then(
      () => {
        if (current) setFailed(false);
      },
      (err: unknown) => {
        if (!current) return;
        if (isSessionRejected(err)) {
          router.replace("/login");
          return;
        }
        setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [router]);

  return (
    <>
      {failed ? (
        <p role="alert" className="px-6 pt-6 text-sm">
          The session could not be checked. Reload the page to try again.
        </p>
      ) : null}
      {children}
    </>
  );
}
