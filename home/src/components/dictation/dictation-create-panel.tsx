"use client";

import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, Upload } from "lucide-react";
import { getApiBaseUrl } from "@/lib/config/env";
import { previewDictationFile, previewDictationYoutube } from "@/lib/api/dictation";
import { parseCues } from "@/lib/dictation/cues";
import {
  CREATING_SUBTITLE_MESSAGE,
  DOWNLOADING_MESSAGE,
  isMp3OrMp4File,
  isYoutubeLink,
  NOT_MP3_MESSAGE,
  NOT_SAVED_MESSAGE,
  previewError,
  YOUTUBE_LINK_MESSAGE,
} from "@/lib/dictation/messages";
import type { DictationPreview } from "@/types/api";
import { SentenceModal } from "./sentence-modal";

/**
 * Creates a subtitle from a YouTube link or an mp3/mp4 file without saving it (FR-95, FR-94).
 * The result lists the sentences and is cleared when the page reloads.
 */
export function DictationCreatePanel() {
  const [link, setLink] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [mode, setMode] = useState<"file" | "link">("file");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DictationPreview | null>(null);
  const [sentencesOpen, setSentencesOpen] = useState(false);
  // Where the modal plays the audio: a browser copy of a file, or the server copy of a YouTube preview.
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const nameRef = useRef<HTMLButtonElement>(null);

  // A browser copy of a file is released when the audio changes or the page closes.
  useEffect(() => {
    return () => {
      if (audioSrc?.startsWith("blob:")) URL.revokeObjectURL(audioSrc);
    };
  }, [audioSrc]);

  function start() {
    setError(null);
    setResult(null);
    setBusy(true);
    setPercent(0);
    setProcessing(false);
  }

  function finish(preview: DictationPreview, src: string | null) {
    setResult(preview);
    setAudioSrc(src);
    setBusy(false);
  }

  function fail(err: unknown) {
    setError(previewError(err));
    setBusy(false);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0] ?? null;
    setError(null);
    setResult(null);
    if (chosen && !isMp3OrMp4File(chosen)) {
      setFile(null);
      setError(NOT_MP3_MESSAGE);
      return;
    }
    setFile(chosen);
  }

  function handleFileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    start();
    setMode("file");
    // The modal plays the file from this browser copy; the server keeps none (UA-73).
    const copy = URL.createObjectURL(file);
    previewDictationFile(file, (value) => {
      setPercent(value);
      if (value >= 100) setProcessing(true);
    })
      .then((preview) => {
        finish(preview, copy);
      })
      .catch((err: unknown) => {
        URL.revokeObjectURL(copy);
        fail(err);
      });
  }

  function handleLinkSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = link.trim();
    if (!isYoutubeLink(url)) {
      setError(YOUTUBE_LINK_MESSAGE);
      setResult(null);
      return;
    }
    start();
    setMode("link");
    setProcessing(true);
    previewDictationYoutube(url)
      .then((preview) => {
        finish(preview, preview.audioUrl ? `${getApiBaseUrl()}${preview.audioUrl}` : null);
      })
      .catch(fail);
  }

  return (
    <div className="flex flex-col gap-10">
      <form onSubmit={handleLinkSubmit} className="flex flex-col gap-3">
        <label htmlFor="dictation-link" className="font-mono text-[12px] text-subtle">
          YouTube link
        </label>
        <div className="flex items-center gap-3">
          <input
            id="dictation-link"
            type="url"
            value={link}
            onChange={(event) => {
              setLink(event.target.value);
            }}
            placeholder="https://www.youtube.com/watch?v=…"
            disabled={busy}
            className="flex-1 border border-default bg-transparent px-3 py-2 font-serif text-[17px]"
          />
          <button
            type="submit"
            disabled={busy || link.trim() === ""}
            aria-label="Create from link"
            title="Create from link"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-default disabled:invisible"
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </form>

      <form onSubmit={handleFileSubmit} className="flex flex-wrap items-center gap-3">
        <label className="inline-flex w-fit cursor-pointer items-center gap-2 border border-default px-4 py-2 font-mono text-[13px]">
          <Upload size={16} aria-hidden="true" />
          {file ? file.name : "Upload a file"}
          <input
            type="file"
            accept=".mp3,.mp4,audio/mpeg,video/mp4"
            onChange={handleFileChange}
            disabled={busy}
            className="sr-only"
          />
        </label>
        <button
          type="submit"
          disabled={busy || !file}
          aria-label="Create dictation"
          title="Create dictation"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-default disabled:invisible"
        >
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>

      {busy ? (
        <div className="flex flex-col gap-2" role="status">
          {processing ? (
            <p className="font-serif text-[17px] text-muted italic">
              {mode === "file" ? CREATING_SUBTITLE_MESSAGE : DOWNLOADING_MESSAGE}
            </p>
          ) : (
            <>
              <div className="h-2 w-full bg-black/10" aria-hidden="true">
                <div className="h-2 bg-black" style={{ width: `${String(percent)}%` }} />
              </div>
              <p className="font-mono text-[12px] text-subtle">Uploading {percent}%</p>
            </>
          )}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="font-serif text-[17px] text-red-700">
          {error}
        </p>
      ) : null}

      {result ? (
        <section aria-label="Created dictation" className="flex flex-col gap-2">
          <button
            ref={nameRef}
            type="button"
            onClick={() => {
              setSentencesOpen(true);
            }}
            className="w-fit text-left font-serif text-[22px] underline"
          >
            {result.name}
          </button>
          <p className="font-serif text-[17px] text-muted italic">{NOT_SAVED_MESSAGE}</p>
        </section>
      ) : null}

      {result && sentencesOpen ? (
        <SentenceModal
          title={result.name}
          cues={parseCues(result.subtitle)}
          audioSrc={audioSrc}
          autoPlay
          onClose={() => {
            setSentencesOpen(false);
            nameRef.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}
