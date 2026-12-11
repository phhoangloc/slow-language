"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
  confirmProfileChange,
  requestProfileChange,
  type ProfileChangeInput,
} from "@/lib/api/profile";
import {
  CODE_SENT_MESSAGE,
  NOTHING_TO_CHANGE_MESSAGE,
  profileError,
} from "@/lib/auth/profile-messages";
import { loadProfile } from "@/lib/profile/load-profile";
import type { ProfileView as Profile } from "@/types/api";

const inputClass =
  "w-full border border-subtle bg-card px-3 py-2 text-body outline-none focus:ring-2 focus:ring-focus";

type Step = "details" | "code";

/**
 * Edits username, email and password (FR-54, UA-20). Step 1 asks the backend to send a code to the
 * current email; step 2 applies the change with that code. No current password is asked (USER-07).
 */
export function ProfileEditForm() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<Step>("details");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; email?: string }>({});

  useEffect(() => {
    let current = true;
    loadProfile().then(
      (loaded) => {
        if (!current) return;
        if (!loaded) {
          router.replace("/login");
          return;
        }
        setProfile(loaded);
        setUsername(loaded.username);
        setEmail(loaded.email);
        setLoading(false);
      },
      (err: unknown) => {
        if (current) {
          setError(profileError(err).message);
          setLoading(false);
        }
      },
    );
    return () => {
      current = false;
    };
  }, [router]);

  /**
   * The fields that differ from the profile. An empty password field is not sent (USER-07).
   * Only changed values are sent (FR-52).
   */
  function changes(): ProfileChangeInput {
    if (!profile) return {};
    const input: ProfileChangeInput = {};
    if (username.trim() !== profile.username) input.username = username.trim();
    if (email.trim().toLowerCase() !== profile.email) input.email = email.trim().toLowerCase();
    if (password.length > 0) input.password = password;
    return input;
  }

  async function handleSendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setFieldErrors({});
    const input = changes();
    if (Object.keys(input).length === 0) {
      setError(NOTHING_TO_CHANGE_MESSAGE);
      return;
    }
    setBusy(true);
    try {
      await requestProfileChange(input);
      setStep("code");
      setNotice(CODE_SENT_MESSAGE);
    } catch (err) {
      const mapped = profileError(err);
      if (mapped.field) setFieldErrors({ [mapped.field]: mapped.message });
      else setError(mapped.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await confirmProfileChange(code.trim());
      setPassword("");
      router.push("/profile");
    } catch (err) {
      setError(profileError(err).message);
      setBusy(false);
    }
  }

  if (loading) return <p className="text-sm">Loading your profile…</p>;

  if (step === "code") {
    return (
      <form
        onSubmit={handleConfirm}
        noValidate
        className="flex w-full max-w-sm flex-col gap-4 bg-card p-6"
      >
        <h1 className="text-xl">Confirm the change</h1>
        {notice ? (
          <p role="status" className="text-sm">
            {notice}
          </p>
        ) : null}

        <label className="flex flex-col gap-1 text-sm">
          Code from the email
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
            }}
            className={inputClass}
          />
        </label>

        {error ? (
          <p role="alert" className="text-accent">
            {error}
          </p>
        ) : null}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={busy}
            className="bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
          >
            {busy ? "Saving…" : "Confirm"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setStep("details");
              setError(null);
            }}
            className="px-4 py-2 text-link hover:text-link-hover disabled:opacity-50"
          >
            Change details
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSendCode}
      noValidate
      className="flex w-full max-w-sm flex-col gap-4 bg-card p-6"
    >
      <h1 className="text-xl">Edit profile</h1>

      <label className="flex flex-col gap-1 text-sm">
        Username
        <input
          name="username"
          required
          minLength={6}
          maxLength={50}
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
          }}
          className={inputClass}
        />
        {fieldErrors.username ? (
          <span role="alert" className="text-accent">
            {fieldErrors.username}
          </span>
        ) : null}
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
          className={inputClass}
        />
        {fieldErrors.email ? (
          <span role="alert" className="text-accent">
            {fieldErrors.email}
          </span>
        ) : null}
      </label>

      <label className="flex flex-col gap-1 text-sm">
        New password (optional)
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={200}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
          }}
          className={inputClass}
        />
        <span className="text-muted">Leave empty to keep your current password.</span>
      </label>

      {error ? (
        <p role="alert" className="text-accent">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
        >
          {busy ? "Sending code…" : "Send code"}
        </button>
        <Link href="/profile" className="text-sm text-link hover:text-link-hover">
          Cancel
        </Link>
      </div>
    </form>
  );
}
