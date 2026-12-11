"use client";

import { useEffect, useState } from "react";
import { getHealth } from "@/lib/api/health";
import { ApiConfigError } from "@/lib/config/env";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type StatusView =
  | { kind: "loading" }
  | { kind: "connected" }
  | { kind: "database-down" }
  | { kind: "unreachable" }
  | { kind: "not-configured" };

const VIEWS: Record<StatusView["kind"], { label: string; badge: BadgeVariant; text: string }> = {
  loading: { label: "Checking…", badge: "neutral", text: "Requesting the backend health check." },
  connected: {
    label: "Connected",
    badge: "accent-2",
    text: "The backend is running and the database answers.",
  },
  "database-down": {
    label: "Database unavailable",
    badge: "accent",
    text: "The backend is running, but the database did not answer.",
  },
  unreachable: {
    label: "Backend unreachable",
    badge: "outline",
    text: "The CMS could not reach the backend. Check that it is running and that CORS allows this origin.",
  },
  "not-configured": {
    label: "Backend URL is not configured",
    badge: "outline",
    text: "Set NEXT_PUBLIC_API_URL in cms/.env.local, then restart the CMS.",
  },
};

/** Shows whether the backend and its database are reachable (FR-14). Never shows a raw error body. */
export function BackendStatusCard() {
  const [view, setView] = useState<StatusView>({ kind: "loading" });

  useEffect(() => {
    let active = true;

    getHealth().then(
      (health) => {
        if (!active) return;
        setView(health.database === "up" ? { kind: "connected" } : { kind: "database-down" });
      },
      (error: unknown) => {
        if (!active) return;
        setView(
          error instanceof ApiConfigError ? { kind: "not-configured" } : { kind: "unreachable" },
        );
      },
    );

    return () => {
      active = false;
    };
  }, []);

  const current = VIEWS[view.kind];

  return (
    <Card kicker="Backend API" title="Connection status">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={current.badge}>{current.label}</Badge>
      </div>
      <p className="text-sm text-text/80">{current.text}</p>
    </Card>
  );
}
