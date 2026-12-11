"use client";

import { useEffect, useRef, useState } from "react";
import { activateUser } from "@/lib/api/users";
import { ACTIVATION_INVALID, ACTIVATION_SUCCESS } from "@/lib/auth/messages";

/**
 * Calls the activation API once when the page opens (FR-45). The ref guards against a second call
 * from React's development double-invocation of effects.
 */
export function ActivateView({ token }: { token: string }) {
  const called = useRef(false);
  // Without a token there is nothing to call, so the message is known from the start.
  const [message, setMessage] = useState<string | null>(token ? null : ACTIVATION_INVALID);

  useEffect(() => {
    if (called.current || !token) return;
    called.current = true;
    activateUser(token).then(
      () => {
        setMessage(ACTIVATION_SUCCESS);
      },
      () => {
        setMessage(ACTIVATION_INVALID);
      },
    );
  }, [token]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 bg-card p-6">
      <h1 className="text-xl">Activate account</h1>
      <p role="status" className="text-body">
        {message ?? "Activating your account…"}
      </p>
    </div>
  );
}
