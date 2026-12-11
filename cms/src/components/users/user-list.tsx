"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listUsers } from "@/lib/api/users";
import type { AdminUser } from "@/types/api";

type State = { status: "loading" } | { status: "ready"; rows: AdminUser[] } | { status: "error" };

function statusLabel(user: AdminUser): string {
  if (user.isBanned) return "Banned";
  return user.active ? "Active" : "Inactive";
}

/** The user list (FR-46). Each row opens the edit page. */
export function UserList() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let current = true;
    listUsers().then(
      (rows) => {
        if (current) setState({ status: "ready", rows });
      },
      () => {
        if (current) setState({ status: "error" });
      },
    );
    return () => {
      current = false;
    };
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">Users</h2>
        <Link
          href="/user/new"
          className="px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100"
        >
          New user
        </Link>
      </div>

      {state.status === "loading" ? <p className="text-sm">Loading users…</p> : null}
      {state.status === "error" ? (
        <p role="alert" className="text-sm">
          The users could not be loaded. Try again.
        </p>
      ) : null}
      {state.status === "ready" && state.rows.length === 0 ? (
        <p className="text-sm">No users yet.</p>
      ) : null}
      {state.status === "ready" && state.rows.length > 0 ? (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-400">
              <th className="py-2 font-semibold">Username</th>
              <th className="py-2 font-semibold">Email</th>
              <th className="py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {state.rows.map((user) => (
              <tr key={user.id} className="border-b border-neutral-300">
                <td className="py-2">
                  <Link href={`/user/${String(user.id)}/edit`} className="text-accent underline">
                    {user.username}
                  </Link>
                </td>
                <td className="py-2">{user.email}</td>
                <td className="py-2">{statusLabel(user)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </section>
  );
}
