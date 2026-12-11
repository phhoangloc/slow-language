"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { listUsers, updateUser } from "@/lib/api/users";
import { userFormError } from "@/lib/users/messages";
import type { AdminUser } from "@/types/api";

const inputClass =
  "w-full border border-neutral-400 bg-surface px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent";

type LoadState =
  { status: "loading" } | { status: "ready"; user: AdminUser | null } | { status: "error" };

/** Loads one user for the edit page. The admin list is the only read endpoint (FR-46). */
export function UserEditLoader({ id }: { id: number }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let current = true;
    listUsers().then(
      (rows) => {
        if (current) setState({ status: "ready", user: rows.find((row) => row.id === id) ?? null });
      },
      () => {
        if (current) setState({ status: "error" });
      },
    );
    return () => {
      current = false;
    };
  }, [id]);

  if (state.status === "loading") return <p className="text-sm">Loading user…</p>;
  if (state.status === "error")
    return (
      <p role="alert" className="text-sm">
        The user could not be loaded. Try again.
      </p>
    );
  if (!state.user)
    return (
      <p role="alert" className="text-sm">
        This user does not exist.
      </p>
    );
  return <UserEditor user={state.user} />;
}

/** Edits username and email, and bans or unbans the account (FR-48, FR-49). */
function UserEditor({ user: initial }: { user: AdminUser }) {
  const [user, setUser] = useState(initial);
  const [username, setUsername] = useState(initial.username);
  const [email, setEmail] = useState(initial.email);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; email?: string }>({});

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setFieldErrors({});
    try {
      const updated = await updateUser(user.id, { username, email });
      setUser(updated);
      setMessage("Saved.");
    } catch (err) {
      const mapped = userFormError(err);
      if (mapped.field) setFieldErrors({ [mapped.field]: mapped.message });
      else setMessage(mapped.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleBan() {
    setBusy(true);
    setMessage(null);
    try {
      const updated = await updateUser(user.id, { isBanned: !user.isBanned });
      setUser(updated);
      setMessage(updated.isBanned ? "User banned." : "User unbanned.");
    } catch (err) {
      setMessage(userFormError(err).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <form onSubmit={save} noValidate className="flex flex-col gap-4">
        <h2 className="text-xl">Edit user</h2>

        <label className="flex flex-col gap-1 text-sm">
          Username
          <input
            name="username"
            required
            minLength={6}
            maxLength={50}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
            }}
            className={inputClass}
          />
          {fieldErrors.username ? <span role="alert">{fieldErrors.username}</span> : null}
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            type="email"
            name="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
            }}
            className={inputClass}
          />
          {fieldErrors.email ? <span role="alert">{fieldErrors.email}</span> : null}
        </label>

        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>
            Save changes
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-2 text-sm">
        <p>Status: {user.isBanned ? "Banned" : user.active ? "Active" : "Inactive"}</p>
        <div>
          <Button type="button" variant="secondary" disabled={busy} onClick={toggleBan}>
            {user.isBanned ? "Unban user" : "Ban user"}
          </Button>
        </div>
      </div>

      {message ? (
        <p role="status" className="text-sm">
          {message}
        </p>
      ) : null}

      <Link href="/user" className="text-sm text-accent underline">
        Back to users
      </Link>
    </div>
  );
}
