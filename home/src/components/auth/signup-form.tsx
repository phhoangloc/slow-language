"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { registerUser } from "@/lib/api/users";
import { SIGNUP_CHECK_EMAIL, signupError } from "@/lib/auth/messages";

const inputClass =
  "w-full border border-subtle bg-card px-3 py-2 text-body outline-none focus:ring-2 focus:ring-focus";

/** Sign-up form (FR-43). Calls POST /api/v1/users and shows the field or form message. */
export function SignupForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; email?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    try {
      await registerUser({ username, email, password });
      setDone(true);
    } catch (err) {
      const mapped = signupError(err);
      if (mapped.field) {
        setFieldErrors({ [mapped.field]: mapped.message });
      } else {
        setFormError(mapped.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="flex w-full max-w-sm flex-col gap-4 bg-card p-6">
        <h1 className="text-xl">Sign up</h1>
        <p role="status" className="text-body">
          {SIGNUP_CHECK_EMAIL}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full max-w-sm flex-col gap-4 bg-card p-6"
    >
      <h1 className="text-xl">Sign up</h1>

      <label className="flex flex-col gap-1 text-sm">
        Username
        <input
          name="username"
          autoComplete="username"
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
        Password
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
          }}
          className={inputClass}
        />
      </label>

      {formError ? (
        <p role="alert" className="text-accent">
          {formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="self-start bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
      >
        {submitting ? "Creating account…" : "Create account"}
      </button>

      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-link hover:text-link-hover">
          Log in
        </Link>
      </p>
    </form>
  );
}
