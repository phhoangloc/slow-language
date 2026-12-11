"use client";

import Link from "next/link";
import { FileText, Music } from "lucide-react";
import { useEffect, useState } from "react";
import { listFiles } from "@/lib/api/files";
import { getApiBaseUrl } from "@/lib/config/env";
import { formatSize, isAudioExtension } from "@/lib/files/format";
import { fileError } from "@/lib/files/messages";
import type { AdminFile } from "@/types/api";

type State =
  | { status: "loading" }
  | { status: "ready"; rows: AdminFile[] }
  | { status: "error"; message: string };

/** The file list (FR-65). Images show a preview; other files show a document icon. */
export function FileList() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let current = true;
    listFiles().then(
      (rows) => {
        if (current) setState({ status: "ready", rows });
      },
      (err: unknown) => {
        if (current) setState({ status: "error", message: fileError(err).message });
      },
    );
    return () => {
      current = false;
    };
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">Files</h2>
        <Link
          href="/file/new"
          className="px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100"
        >
          New file
        </Link>
      </div>

      {state.status === "loading" ? <p className="text-sm">Loading files…</p> : null}
      {state.status === "error" ? (
        <p role="alert" className="text-sm">
          {state.message}
        </p>
      ) : null}
      {state.status === "ready" && state.rows.length === 0 ? (
        <p className="text-sm">No files yet</p>
      ) : null}
      {state.status === "ready" && state.rows.length > 0 ? (
        <ul className="flex flex-col divide-y divide-neutral-300 border-y border-neutral-300">
          {state.rows.map((file) => (
            <li key={file.id} className="flex items-center gap-4 py-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center border border-neutral-300 bg-neutral-100">
                {file.isImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- files are served by the backend, not optimised by Next.js
                  <img
                    src={`${getApiBaseUrl()}${file.url}`}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : isAudioExtension(file.extension) ? (
                  <Music aria-hidden="true" size={22} className="text-neutral-700" />
                ) : (
                  <FileText aria-hidden="true" size={22} className="text-neutral-700" />
                )}
              </span>
              <Link href={`/file/${String(file.id)}`} className="flex-1 text-accent underline">
                {file.name}
              </Link>
              <span className="text-sm text-neutral-700 uppercase">{file.extension}</span>
              <span className="w-24 text-right text-sm text-neutral-700">
                {formatSize(file.sizeBytes)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
