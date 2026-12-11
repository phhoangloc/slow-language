"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { createUser } from "@/lib/api/users";
import { userFormError } from "@/lib/users/messages";

const inputClass =
  "w-full border border-neutral-400 bg-surface px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent";

/** Creates a user (FR-47). Active by default; the checkbox turns that off. */
export function UserCreateForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [active, setActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; email?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    try {
      await createUser({ username, email, password, active });
      router.push("/user");
    } catch (err) {
      const mapped = userFormError(err);
      if (mapped.field) {
        setFieldErrors({ [mapped.field]: mapped.message });
      } else {
        setFormError(mapped.message);
      }
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-md flex-col gap-4">
      <h2 className="text-xl">New user</h2>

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

      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          type="password"
          name="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
          }}
          className={inputClass}
        />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => {
            setActive(e.target.checked);
          }}
        />
        Active
      </label>

      {formError ? (
        <p role="alert" className="text-sm">
          {formError}
        </p>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Create user"}
        </Button>
      </div>
    </form>
  );
}
