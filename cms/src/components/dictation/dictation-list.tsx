"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { listDictations } from "@/lib/api/dictation";
import { getApiBaseUrl } from "@/lib/config/env";
import { DICTATION_DELETED_MESSAGE, dictationError } from "@/lib/dictation/messages";
import type { Dictation } from "@/types/api";
import { DictationPlayButton } from "./dictation-play-button";

type State =
  | { status: "loading" }
  | { status: "ready"; rows: Dictation[] }
  | { status: "error"; message: string };

/** The dictation list (FR-79, FR-82): newest first, each with its name and a play button (FR-83). */
export function DictationList() {
  const [state, setState] = useState<State>({ status: "loading" });
  /** Set by the edit page after a delete (FR-88). */
  const deleted = useSearchParams().get("deleted") === "1";

  useEffect(() => {
    let current = true;
    listDictations().then(
      (rows) => {
        if (current) setState({ status: "ready", rows });
      },
      (err: unknown) => {
        if (current) setState({ status: "error", message: dictationError(err) });
      },
    );
    return () => {
      current = false;
    };
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">Dictations</h2>
        <Link
          href="/dictation/new"
          className="px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100"
        >
          New dictation
        </Link>
      </div>

      {deleted ? (
        <p role="status" className="text-sm">
          {DICTATION_DELETED_MESSAGE}
        </p>
      ) : null}
      {state.status === "loading" ? <p className="text-sm">Loading…</p> : null}
      {state.status === "error" ? (
        <p role="alert" className="text-sm">
          {state.message}
        </p>
      ) : null}
      {state.status === "ready" && state.rows.length === 0 ? (
        <p className="text-sm">No dictations yet</p>
      ) : null}
      {state.status === "ready" && state.rows.length > 0 ? (
        <ul className="flex flex-col divide-y divide-neutral-300 border-y border-neutral-300">
          {state.rows.map((dictation) => (
            <li key={dictation.id} className="flex items-center gap-4 py-3">
              <Link
                href={`/dictation/${String(dictation.id)}`}
                className="flex-1 text-base text-accent underline"
              >
                {dictation.name}
              </Link>
              <DictationPlayButton
                name={dictation.name}
                src={`${getApiBaseUrl()}${dictation.fileUrl}`}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
