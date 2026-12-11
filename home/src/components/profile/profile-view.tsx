"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadProfile } from "@/lib/profile/load-profile";
import { profileError } from "@/lib/auth/profile-messages";
import type { ProfileView as Profile } from "@/types/api";

type State =
  | { status: "loading" }
  | { status: "ready"; profile: Profile }
  | { status: "error"; message: string };

/** Shows the signed-in user's profile (FR-51). With no session the visitor goes to `/login`. */
export function ProfileView() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let current = true;
    loadProfile().then(
      (profile) => {
        if (!current) return;
        if (profile) setState({ status: "ready", profile });
        else router.replace("/login");
      },
      (err: unknown) => {
        if (current) setState({ status: "error", message: profileError(err).message });
      },
    );
    return () => {
      current = false;
    };
  }, [router]);

  if (state.status === "loading") {
    return <p className="text-sm">Loading your profile…</p>;
  }
  if (state.status === "error") {
    return (
      <p role="alert" className="text-accent">
        {state.message}
      </p>
    );
  }

  return (
    <section className="flex w-full max-w-sm flex-col gap-4 bg-card p-6">
      <h1 className="text-xl">Your profile</h1>
      <dl className="flex flex-col gap-3 text-sm">
        <div>
          <dt className="text-muted">Username</dt>
          <dd>{state.profile.username}</dd>
        </div>
        <div>
          <dt className="text-muted">Email</dt>
          <dd>{state.profile.email}</dd>
        </div>
      </dl>
      <Link href="/profile/edit" className="self-start bg-accent px-4 py-2 text-on-accent">
        Edit profile
      </Link>
    </section>
  );
}
