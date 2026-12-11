"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { FileDropZone } from "@/components/files/file-drop-zone";
import { FilePreview } from "@/components/files/file-preview";
import { createDictation, createDictationFromYoutube } from "@/lib/api/dictation";
import {
  DICTATION_CREATED_MESSAGE,
  dictationError,
  isMp3File,
  isYoutubeLink,
  NOT_MP3_MESSAGE,
  YOUTUBE_LINK_MESSAGE,
} from "@/lib/dictation/messages";
import { extensionOf } from "@/lib/files/format";
import { parseCues } from "@/lib/dictation/cues";
import type { Dictation } from "@/types/api";

/** Only mp3 and mp4 files are offered in the picker (DICTATION-01, FR-77, UA-61). */
const MP3_ACCEPT = ".mp3,.mp4,audio/mpeg,video/mp4";

/**
 * Create a dictation from a file or from a YouTube link (FR-77, FR-78, FR-90). Each form creates
 * one dictation and has its own status line.
 */
export function DictationCreateForm() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  /** The dictation created last, from either form: its sentences are listed (FR-91). */
  const [created, setCreated] = useState<Dictation | null>(null);

  const [link, setLink] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkResult, setLinkResult] = useState<string | null>(null);

  function handleFile(next: File) {
    setResult(null);
    if (!isMp3File(next)) {
      setFile(null);
      setError(NOT_MP3_MESSAGE);
      return;
    }
    setFile(next);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setCreated(null);
    if (!file) {
      setError("Choose an mp3 file to create the dictation.");
      return;
    }

    const form = new FormData();
    form.append("file", file);

    setBusy(true);
    setPercent(0);
    try {
      const dictation = await createDictation(form, setPercent);
      setCreated(dictation);
      setResult(DICTATION_CREATED_MESSAGE);
      setFile(null);
    } catch (err) {
      setError(dictationError(err));
    } finally {
      setBusy(false);
      setPercent(0);
    }
  }

  async function handleLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLinkError(null);
    setLinkResult(null);
    setCreated(null);
    const url = link.trim();
    if (!isYoutubeLink(url)) {
      setLinkError(YOUTUBE_LINK_MESSAGE);
      return;
    }

    setLinkBusy(true);
    try {
      const dictation = await createDictationFromYoutube(url);
      setCreated(dictation);
      setLinkResult(DICTATION_CREATED_MESSAGE);
      setLink("");
    } catch (err) {
      setLinkError(dictationError(err));
    } finally {
      setLinkBusy(false);
    }
  }

  // Once every byte is sent the server builds the subtitle, so the label changes at 100 %.
  const subtitleStep = busy && percent >= 100;
  const buttonLabel = busy
    ? subtitleStep
      ? "Creating subtitle…"
      : "Uploading…"
    : "Create dictation";

  return (
    <div className="flex w-full max-w-xl flex-col gap-12">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <h2 className="text-xl">New dictation</h2>

        <div className="flex flex-col gap-2 text-sm">
          <span>MP3 or MP4 file</span>
          <FileDropZone onFile={handleFile} disabled={busy || linkBusy} accept={MP3_ACCEPT} />
          {error ? (
            <p role="alert" className="text-accent-700">
              {error}
            </p>
          ) : null}
          {file ? (
            <FilePreview
              name={file.name}
              extension={extensionOf(file.name)}
              sizeBytes={file.size}
              src={null}
            />
          ) : null}
        </div>

        {busy ? (
          <div className="flex flex-col gap-2 text-sm">
            <div
              role="progressbar"
              aria-label="Upload progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="h-2 w-full border border-neutral-400 bg-surface"
            >
              <div className="h-full bg-accent" style={{ width: `${String(percent)}%` }} />
            </div>
            <span>{subtitleStep ? "Creating subtitle…" : `Uploading… ${String(percent)}%`}</span>
          </div>
        ) : null}

        {result ? (
          <p role="status" className="text-sm">
            {result}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy || linkBusy}
          className="self-start px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100 disabled:opacity-45"
        >
          {buttonLabel}
        </button>
      </form>

      <form onSubmit={handleLink} noValidate className="flex flex-col gap-5">
        <h2 className="text-xl">From a YouTube link</h2>

        <label className="flex flex-col gap-2 text-sm">
          YouTube link
          <input
            type="url"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            disabled={linkBusy}
            placeholder="https://www.youtube.com/watch?v=…"
            className="border border-neutral-400 bg-surface px-3 py-2 text-sm"
          />
        </label>

        {linkError ? (
          <p role="alert" className="text-sm text-accent-700">
            {linkError}
          </p>
        ) : null}

        {linkBusy ? (
          <p role="status" className="text-sm">
            Downloading from YouTube… this can take a few minutes.
          </p>
        ) : null}

        {linkResult ? (
          <p role="status" className="text-sm">
            {linkResult}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={linkBusy || busy || link.trim() === ""}
          className="self-start px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100 disabled:opacity-45"
        >
          {linkBusy ? "Downloading from YouTube…" : "Create from link"}
        </button>
      </form>

      {created ? <SentenceList dictation={created} /> : null}
    </div>
  );
}

/** The sentences of a dictation just created, read-only, with a link to its edit page (FR-91). */
function SentenceList({ dictation }: { dictation: Dictation }) {
  const cues = parseCues(dictation.subtitle) ?? [];
  return (
    <section aria-label="Sentences of the new dictation" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold">{dictation.name}</h3>
        <Link
          href={`/dictation/${String(dictation.id)}`}
          className="px-3 py-1 text-sm font-semibold text-accent hover:bg-accent-100"
        >
          Edit
        </Link>
      </div>
      {cues.length === 0 ? (
        <p className="text-sm">No subtitle sentences</p>
      ) : (
        <ol className="flex flex-col divide-y divide-neutral-300 border-y border-neutral-300">
          {cues.map((cue, index) => (
            <li key={index} className="flex flex-col gap-1 py-2 text-sm">
              <span className="text-xs text-neutral-700">
                {cue.start} → {cue.end}
              </span>
              <span>{cue.text}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
