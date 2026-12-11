"use client";

import { Pencil } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteDictation, getDictation, updateDictation } from "@/lib/api/dictation";
import { getApiBaseUrl } from "@/lib/config/env";
import {
  DICTATION_NO_TIMING_MESSAGE,
  DICTATION_SAVED_MESSAGE,
  dictationError,
} from "@/lib/dictation/messages";
import { buildVtt, type Cue, parseCues, timeToSeconds } from "@/lib/dictation/cues";
import { joinSentences, splitSentences } from "@/lib/dictation/sentences";

const inputClass =
  "w-full border border-neutral-400 bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent";
const buttonClass = "px-3 py-1 text-sm font-semibold text-accent hover:bg-accent-100";

type LoadState = { status: "loading" } | { status: "ready" } | { status: "error"; message: string };

type Notice = { kind: "ok" | "error"; text: string };

/**
 * One sentence on the page. A timed dictation has its cue times; a dictation created before the
 * timed subtitle (UA-54) has none.
 */
interface Row {
  start?: string;
  end?: string;
  text: string;
}

/** The last part of the stored file address, shown read only (UA-51). */
function fileNameOf(fileUrl: string): string {
  return fileUrl.split("/").pop() ?? fileUrl;
}

/** Rows and timing of a stored subtitle: WebVTT cues when it has them, plain sentences otherwise. */
function rowsOf(subtitle: string): { rows: Row[]; timed: boolean } {
  const cues = parseCues(subtitle);
  if (cues && cues.length > 0) return { rows: cues, timed: true };
  return { rows: splitSentences(subtitle).map((text) => ({ text })), timed: false };
}

/**
 * Edit form of one dictation (DICTATION-03, FR-85). The name is a text field; the subtitle is shown
 * as sentences with their times. Each sentence has an edit button for its text. A click on a
 * sentence plays that part of the mp3 (FR-86). The file cannot be changed (UA-51).
 */
export function DictationEditForm({ id }: { id: number }) {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [name, setName] = useState("");
  const [fileName, setFileName] = useState("");
  const [mp3Url, setMp3Url] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [timed, setTimed] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const [playUntil, setPlayUntil] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let current = true;
    getDictation(id).then(
      (dictation) => {
        if (!current) return;
        const loaded = rowsOf(dictation.subtitle);
        setName(dictation.name);
        setFileName(fileNameOf(dictation.fileUrl));
        setMp3Url(`${getApiBaseUrl()}${dictation.fileUrl}`);
        setRows(loaded.rows);
        setTimed(loaded.timed);
        setLoad({ status: "ready" });
      },
      (err: unknown) => {
        if (current) setLoad({ status: "error", message: dictationError(err) });
      },
    );
    return () => {
      current = false;
    };
  }, [id]);

  function changeText(index: number, text: string) {
    setRows((previous) =>
      previous.map((row, position) => (position === index ? { ...row, text } : row)),
    );
  }

  function finishEdit(index: number) {
    // An emptied sentence is removed, so the saved subtitle has no blank sentence.
    if ((rows[index]?.text ?? "").trim() === "") {
      setRows((previous) => previous.filter((_, position) => position !== index));
    }
    setEditing(null);
  }

  /** Plays the sentence from its start to its end time (FR-86). */
  function playRow(index: number) {
    const row = rows[index];
    const audio = audioRef.current;
    const from = row?.start === undefined ? Number.NaN : timeToSeconds(row.start);
    const to = row?.end === undefined ? Number.NaN : timeToSeconds(row.end);
    if (!audio || !Number.isFinite(from) || !Number.isFinite(to)) {
      setNotice({ kind: "error", text: DICTATION_NO_TIMING_MESSAGE });
      return;
    }
    setNotice(null);
    audio.currentTime = from;
    setPlayUntil(to);
    audio.play().catch(() => setPlayUntil(null));
  }

  /** Pauses when the sentence end is reached; the time updates come from the audio element. */
  function stopAtEnd() {
    const audio = audioRef.current;
    if (audio && playUntil !== null && audio.currentTime >= playUntil) {
      audio.pause();
      setPlayUntil(null);
    }
  }

  /** Deletes the dictation and its mp3 (FR-87, FR-88). The list page then shows the result. */
  async function removeDictation() {
    setDeleting(true);
    setNotice(null);
    try {
      await deleteDictation(id);
      router.push("/dictation?deleted=1");
    } catch (err) {
      setNotice({ kind: "error", text: dictationError(err) });
      setConfirmingDelete(false);
      setDeleting(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const kept = rows.filter((row) => row.text.trim() !== "");
    const cues: Cue[] = kept.map((row) => ({
      start: row.start ?? "",
      end: row.end ?? "",
      text: row.text.trim(),
    }));
    const subtitle = timed ? buildVtt(cues) : joinSentences(kept.map((row) => row.text));
    if (trimmedName === "" || kept.length === 0) {
      setNotice({ kind: "error", text: "Name and subtitle are required." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const saved = await updateDictation(id, { name: trimmedName, subtitle });
      const loaded = rowsOf(saved.subtitle);
      setName(saved.name);
      setRows(loaded.rows);
      setTimed(loaded.timed);
      setNotice({ kind: "ok", text: DICTATION_SAVED_MESSAGE });
    } catch (err) {
      setNotice({ kind: "error", text: dictationError(err) });
    } finally {
      setSaving(false);
    }
  }

  if (load.status === "loading") return <p className="text-sm">Loading…</p>;
  if (load.status === "error") {
    return (
      <p role="alert" className="text-sm">
        {load.message}
      </p>
    );
  }

  return (
    <form onSubmit={save} className="flex max-w-2xl flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl">Edit dictation</h2>
        <div className="flex flex-wrap items-center gap-3">
          {confirmingDelete ? (
            <>
              <p className="text-sm">Delete this dictation and its mp3? This cannot be undone.</p>
              <button
                type="button"
                onClick={removeDictation}
                disabled={deleting}
                className={buttonClass}
              >
                Yes, delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className={buttonClass}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-100 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                disabled={deleting}
                className={buttonClass}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </header>

      <label className="flex flex-col gap-1 text-sm">
        Name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
        />
      </label>

      <p className="text-sm">File: {fileName} (read only)</p>
      <audio
        ref={audioRef}
        preload="metadata"
        src={mp3Url}
        onTimeUpdate={stopAtEnd}
        onEnded={() => setPlayUntil(null)}
      />

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Subtitle</h3>
        {rows.length === 0 ? <p className="text-sm">No subtitle sentences</p> : null}
        <ol className="flex flex-col divide-y divide-neutral-300 border-y border-neutral-300">
          {rows.map((row, index) => (
            <li key={index} className="flex items-start gap-3 py-2">
              {editing === index ? (
                <>
                  <textarea
                    aria-label={`Sentence ${String(index + 1)}`}
                    value={row.text}
                    onChange={(event) => changeText(index, event.target.value)}
                    rows={2}
                    className={inputClass}
                  />
                  <button type="button" onClick={() => finishEdit(index)} className={buttonClass}>
                    Done
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => playRow(index)}
                    aria-label={`Play sentence ${String(index + 1)}`}
                    className="flex flex-1 flex-col text-left text-sm"
                  >
                    {timed && row.start !== undefined && row.end !== undefined ? (
                      <span className="text-xs text-neutral-700">
                        {row.start} → {row.end}
                      </span>
                    ) : null}
                    <span>{row.text}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit sentence ${String(index + 1)}`}
                    onClick={() => setEditing(index)}
                    className={buttonClass}
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                </>
              )}
            </li>
          ))}
        </ol>
      </section>

      {notice ? (
        <p role={notice.kind === "error" ? "alert" : "status"} className="text-sm">
          {notice.text}
        </p>
      ) : null}
    </form>
  );
}
