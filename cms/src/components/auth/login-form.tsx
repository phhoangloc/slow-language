"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { login } from "@/lib/api/auth";
import { signIn } from "@/lib/auth/sign-in";

/** Eye and eye-off icon paths from the Claude Design "Login" screen. */
const EYE_PATH =
  "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6";
const EYE_OFF_PATH =
  "M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.2 3.2M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6M14.1 14.1a3 3 0 1 1-4.2-4.2M2 2l20 20";

const inputClass =
  "h-12 w-full border border-neutral-400 bg-transparent px-3.5 text-[15px] text-text outline-none focus:border-accent";

/** Email and password form for the admin login (FR-25, FR-26). Styled after the Claude Design "Login" screen. */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const result = await signIn(email, password, login);
    if (result.ok) {
      router.push("/");
      return;
    }
    setError(result.message);
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <h2 className="m-0 text-2xl font-bold">Login</h2>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Email
        <input
          type="email"
          name="email"
          autoComplete="username"
          placeholder="name@company.com"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Password
        <span className="relative flex">
          <input
            type={show ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
            className={`${inputClass} pr-14`}
          />
          <button
            type="button"
            onClick={() => {
              setShow((value) => !value);
            }}
            title={show ? "Hide password" : "Show password"}
            className="absolute top-0 right-0 grid h-12 w-12 cursor-pointer place-items-center border-l border-neutral-400 text-neutral-700 hover:text-accent"
          >
            <svg
              width={20}
              height={20}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={show ? EYE_OFF_PATH : EYE_PATH} />
            </svg>
          </button>
        </span>
      </label>

      {error ? (
        <p
          role="alert"
          className="m-0 border border-[#c98a8a] px-3.5 py-2.5 text-sm text-[#8a1c1c]"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="flex h-14 cursor-pointer items-center justify-between border border-accent bg-transparent pl-4 text-base font-bold text-accent hover:border-accent-800 hover:text-accent-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>{submitting ? "Signing in…" : "Login"}</span>
        <span
          className="grid h-full w-14 place-items-center border-l border-accent"
          aria-hidden="true"
        >
          →
        </span>
      </button>
    </form>
  );
}
