"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdApi {
  initialize(options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }): void;
  renderButton(parent: HTMLElement, options: Record<string, unknown>): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

const GIS_SCRIPT = "https://accounts.google.com/gsi/client";

/**
 * "Log in with Google" (FR-42). Google Identity Services gives the ID token to `onCredential`;
 * the page sends it to the backend. Renders nothing when NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set.
 */
export function GoogleSignInButton({ onCredential }: { onCredential: (idToken: string) => void }) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);

  useEffect(() => {
    callback.current = onCredential;
  });

  function render() {
    const api = window.google?.accounts.id;
    if (!api || !clientId || !container.current) return;
    api.initialize({
      client_id: clientId,
      callback: (response) => {
        callback.current(response.credential);
      },
    });
    api.renderButton(container.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "signin_with",
      width: 320,
    });
  }

  // The script may already be loaded when this component mounts again.
  useEffect(() => {
    render();
    // render reads only the client id and refs, which are stable for this mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  if (!clientId) return null;

  return (
    <>
      <div ref={container} />
      <Script src={GIS_SCRIPT} strategy="afterInteractive" onReady={render} />
    </>
  );
}
