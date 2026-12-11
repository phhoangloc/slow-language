"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { googleLogin, loginUser } from "@/lib/api/users";
import { SIGNUP_CHECK_EMAIL, googleLoginError, loginError } from "@/lib/auth/messages";

const inputClass =
  "w-full border border-subtle bg-card px-3 py-2 text-body outline-none focus:ring-2 focus:ring-focus";

/** Log-in form (FR-44). On success the page navigates to `/`. */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleGoogle(idToken: string) {
    setError(null);
    setNotice(null);
    try {
      const outcome = await googleLogin(idToken);
      if (outcome.kind === "activation-sent") {
        setNotice(SIGNUP_CHECK_EMAIL);
        return;
      }
      router.push("/");
    } catch (err) {
      setError(googleLoginError(err));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await loginUser(email, password);
      router.push("/");
    } catch (err) {
      setError(loginError(err));
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full max-w-sm flex-col gap-4 bg-card p-6"
    >
      <h1 className="text-xl">Log in</h1>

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
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
          }}
          className={inputClass}
        />
      </label>

      {error ? (
        <p role="alert" className="text-accent">
          {error}
        </p>
      ) : null}
      {notice ? <p role="status">{notice}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="self-start bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
      >
        {submitting ? "Logging in…" : "Log in"}
      </button>

      <div className="flex flex-col gap-2">
        <GoogleSignInButton
          onCredential={(idToken) => {
            void handleGoogle(idToken);
          }}
        />
      </div>

      <p className="text-sm text-muted">
        No account yet?{" "}
        <Link href="/signup" className="text-link hover:text-link-hover">
          Sign up
        </Link>
      </p>
    </form>
  );
}
