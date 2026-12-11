"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { FileDropZone } from "@/components/files/file-drop-zone";
import { FilePreview } from "@/components/files/file-preview";
import {
  deleteFile,
  getFile,
  replaceFileContent,
  type UpdateFileInput,
  updateFile,
} from "@/lib/api/files";
import { getApiBaseUrl } from "@/lib/config/env";
import { FILE_NOT_FOUND_MESSAGE, fileError } from "@/lib/files/messages";
import { publicPathFor } from "@/lib/files/slug";
import type { AdminFile } from "@/types/api";

const inputClass =
  "w-full border border-neutral-400 bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; file: AdminFile }
  | { status: "missing" }
  | { status: "error"; message: string };

/** Loads one file by id and shows the detail form (FR-66). */
export function FileDetailLoader({ id }: { id: number }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let current = true;
    getFile(id).then(
      (file) => {
        if (current) setState({ status: "ready", file });
      },
      (err: unknown) => {
        if (!current) return;
        const mapped = fileError(err);
        setState(
          mapped.message === FILE_NOT_FOUND_MESSAGE
            ? { status: "missing" }
            : { status: "error", message: mapped.message },
        );
      },
    );
    return () => {
      current = false;
    };
  }, [id]);

  if (state.status === "loading") return <p className="text-sm">Loading file…</p>;
  if (state.status === "missing") {
    return (
      <p role="alert" className="text-sm">
        {FILE_NOT_FOUND_MESSAGE}
      </p>
    );
  }
  if (state.status === "error") {
    return (
      <p role="alert" className="text-sm">
        {state.message}
      </p>
    );
  }
  return <FileDetailForm file={state.file} />;
}

/**
 * Edits the name and detail of one file, and deletes it (FR-66). The URL input is disabled and
 * follows the name while the admin types (UA-21, UA-25). Save sends only the changed fields.
 */
export function FileDetailForm({ file }: { file: AdminFile }) {
  const router = useRouter();
  const [name, setName] = useState(file.name);
  const [detail, setDetail] = useState(file.detail ?? "");
  const [saved, setSaved] = useState(file);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function changes(): UpdateFileInput {
    const input: UpdateFileInput = {};
    if (name.trim() !== saved.name) input.name = name.trim();
    const nextDetail = detail.trim();
    if (nextDetail !== (saved.detail ?? ""))
      input.detail = nextDetail.length > 0 ? nextDetail : null;
    return input;
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNameError(null);
    setNotice(null);
    const input = changes();
    if (Object.keys(input).length === 0) {
      setNotice("Nothing to save.");
      return;
    }
    setBusy(true);
    try {
      const updated = await updateFile(saved.id, input);
      setSaved(updated);
      setName(updated.name);
      setDetail(updated.detail ?? "");
      setNotice("Saved.");
    } catch (err) {
      const mapped = fileError(err);
      if (mapped.field === "name") setNameError(mapped.message);
      else setError(mapped.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setError(null);
    setBusy(true);
    try {
      await deleteFile(saved.id);
      router.push("/file");
    } catch (err) {
      setError(fileError(err).message);
      setBusy(false);
      setConfirmingDelete(false);
    }
  }

  async function handleReplace(next: File) {
    setError(null);
    setNotice(null);
    const form = new FormData();
    form.append("file", next);
    setBusy(true);
    try {
      const updated = await replaceFileContent(saved.id, form);
      setSaved(updated);
      setNotice("File replaced.");
    } catch (err) {
      setError(fileError(err).message);
    } finally {
      setBusy(false);
    }
  }

  const url = publicPathFor(name, saved.extension);

  return (
    <form onSubmit={handleSave} noValidate className="flex w-full max-w-xl flex-col gap-5">
      <h2 className="text-xl">{saved.name}</h2>

      <FilePreview
        name={saved.name}
        extension={saved.extension}
        sizeBytes={saved.sizeBytes}
        src={`${getApiBaseUrl()}${saved.url}`}
      />

      <label className="flex flex-col gap-1 text-sm">
        Name
        <input
          type="text"
          name="name"
          maxLength={255}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNameError(null);
          }}
          className={inputClass}
        />
        {nameError ? (
          <span role="alert" className="text-accent-700">
            {nameError}
          </span>
        ) : null}
      </label>

      <label className="flex flex-col gap-1 text-sm">
        URL
        <input
          type="text"
          name="url"
          value={url}
          disabled
          readOnly
          aria-describedby="url-hint"
          className={`${inputClass} text-neutral-700`}
        />
        <span id="url-hint" className="text-neutral-700">
          Follows the name. Public address: {getApiBaseUrl()}
          {url}
        </span>
      </label>

      <div className="flex flex-col gap-2 text-sm">
        <span>Replace the file</span>
        <FileDropZone
          onFile={(next) => {
            void handleReplace(next);
          }}
          disabled={busy}
          label={busy ? "Uploading…" : "Drop another file here, or click to replace this one"}
        />
      </div>

      <label className="flex flex-col gap-1 text-sm">
        Detail
        <textarea
          name="detail"
          rows={4}
          maxLength={2000}
          value={detail}
          onChange={(event) => {
            setDetail(event.target.value);
          }}
          className={inputClass}
        />
      </label>

      {notice ? (
        <p role="status" className="text-sm">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-accent-700">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100 disabled:opacity-45"
        >
          Save
        </button>
        {confirmingDelete ? (
          <>
            <span className="text-sm">Delete this file for good?</span>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                void handleDelete();
              }}
              className="px-4 py-2 text-sm font-semibold text-accent-700 hover:bg-accent-100 disabled:opacity-45"
            >
              Yes, delete
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setConfirmingDelete(false);
              }}
              className="px-4 py-2 text-sm text-neutral-700 hover:text-accent"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setConfirmingDelete(true);
            }}
            className="px-4 py-2 text-sm font-semibold text-accent-700 hover:bg-accent-100 disabled:opacity-45"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
