import { z } from "zod";
import { logger } from "../config/logger.js";
import { AppError } from "../errors/app-error.js";
import type { AudioChunker } from "./audio-chunker.js";

/** Creates the subtitle of an audio file (DICTATION-01). Services depend on this interface, not on Gemini (DIP). */
export interface SubtitleGenerator {
  /** Returns the WebVTT text of the media (FR-75). Throws AppError when no subtitle can be created. */
  createSubtitle(media: SubtitleMedia): Promise<string>;
}

/** An audio or video file sent to Gemini: its bytes and MIME type (DICTATION-01, UA-61). */
export interface SubtitleMedia {
  buffer: Buffer;
  mimeType: string;
}

/**
 * Asks for one entry per sentence, with its start and end in seconds (FR-75, UA-56). The backend
 * builds the WebVTT text from the entries, so the timestamps always have the WebVTT format.
 */
export const SUBTITLE_PROMPT =
  "Transcribe the speech in this audio. Start a new entry after every period (.): each entry is one sentence that ends with a period, and never merge two sentences into one entry. Measure start and end on the media's own timeline: seconds from the first frame (0) to the last, so the last end is never later than the length of the media. An entry lasts only as long as its speech; do not stretch an entry over silence or over the next sentence. Return only a JSON array; each entry " +
  'is an object with "start" and "end" (the position in the audio in seconds, a number with decimals) ' +
  'and "text" (the sentence as spoken, in the original language). No commentary.';

/** One sentence of the subtitle: times in seconds and the sentence text (FR-75). */
export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

const cueSchema = z
  .object({ start: z.number().min(0), end: z.number(), text: z.string().trim().min(1) })
  .refine((cue) => cue.end > cue.start, { message: "end must be after start" });
const cuesSchema = z.array(cueSchema).min(1);

/**
 * Largest media sent inline in the request (UA-61). Gemini accepts about 100 MB after base64
 * encoding, so bigger files go through the Files API instead.
 */
export const INLINE_MAX_BYTES = 50 * 1024 * 1024;

/** Pause between two checks of an uploaded file that is still being processed. */
const FILE_POLL_MS = 2000;

/** A file stored with the Gemini Files API (UA-61). */
interface UploadedFile {
  name: string;
  uri: string;
  state?: string;
}

/** Longest time the Gemini request may take (UA-36, FR-75). */
export const GEMINI_TIMEOUT_MS = 180_000;

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_UPLOAD_URL = "https://generativelanguage.googleapis.com/upload/v1beta";

export interface GeminiSettings {
  apiKey: string;
  model: string;
  timeoutMs?: number;
  /** Largest media sent inline; bigger media uses the Files API (default INLINE_MAX_BYTES). */
  inlineMaxBytes?: number;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

/**
 * Removes a Markdown code fence around the text (```text … ```) and surrounding spaces.
 * Exported for tests.
 */
export function stripCodeFence(text: string): string {
  return text
    .trim()
    .replace(/^```[A-Za-z]*\s*/, "")
    .replace(/\s*```$/, "")
    .trim();
}

/**
 * Reads the JSON array of sentences from Gemini's answer (code fence removed). Returns `null` when
 * the answer is not such a list. Exported for tests.
 */
export function parseCues(answer: string): SubtitleCue[] | null {
  let json: unknown;
  try {
    json = JSON.parse(stripCodeFence(answer));
  } catch {
    return null;
  }
  const parsed = cuesSchema.safeParse(json);
  return parsed.success ? parsed.data : null;
}

/** WebVTT text for the sentences: `WEBVTT`, then one `start --> end` cue per sentence. Exported for tests. */
export function toWebVtt(cues: readonly SubtitleCue[]): string {
  const blocks = cues.map(
    (cue) => `${formatTime(cue.start)} --> ${formatTime(cue.end)}\n${cue.text}`,
  );
  return ["WEBVTT", ...blocks].join("\n\n");
}

/** `HH:MM:SS.mmm`, the WebVTT time format. */
function formatTime(seconds: number): string {
  const totalMs = Math.round(seconds * 1000);
  const ms = totalMs % 1000;
  const totalSeconds = Math.floor(totalMs / 1000);
  const parts = [
    Math.floor(totalSeconds / 3600),
    Math.floor(totalSeconds / 60) % 60,
    totalSeconds % 60,
  ];
  return `${parts.map((part) => String(part).padStart(2, "0")).join(":")}.${String(ms).padStart(3, "0")}`;
}

function subtitleFailed(): AppError {
  return new AppError(502, "SUBTITLE_FAILED", "The subtitle could not be created");
}

/** True for a transcribe model: it returns word timestamps when asked (UA-63). */
export function isTranscribeModel(model: string): boolean {
  return /transcribe/.test(model);
}

/** A part of a Gemini answer: text, or the word timestamps of a transcribe model. */
interface AnswerPart {
  text?: string;
  audioTranscription?: { words?: { word?: unknown; startOffset?: unknown; endOffset?: unknown }[] };
}

/** One word with its times in seconds (UA-63). */
export interface TimedWord {
  text: string;
  start: number;
  end: number;
}

/** Word timestamps from a transcribe answer; offsets look like "1.600s" (UA-63). */
export function wordsOf(parts: readonly AnswerPart[]): TimedWord[] {
  const words: TimedWord[] = [];
  for (const part of parts) {
    for (const w of part.audioTranscription?.words ?? []) {
      const text = (typeof w.word === "string" ? w.word : "").trim();
      const start = Number.parseFloat(String(w.startOffset));
      const end = Number.parseFloat(String(w.endOffset));
      if (text && Number.isFinite(start) && Number.isFinite(end)) {
        words.push({ text, start, end: Math.max(start, end) });
      }
    }
  }
  return words;
}

/** WebVTT text from the parts of one answer: words for a transcribe model, else the JSON list. */
function subtitleFrom(parts: readonly AnswerPart[], transcribe: boolean): string {
  const cues = transcribe
    ? cuesFromWords(wordsOf(parts))
    : parseCues(parts.map((p) => p.text ?? "").join(""));
  if (!cues) {
    logger.error("Gemini answer has no timed sentences");
    throw subtitleFailed();
  }
  return toWebVtt(cues);
}

/** A word that ends a sentence: it ends with . ! ? or the full-width forms, optionally closed. */
const SENTENCE_END = /[.!?。！？…]["')\]]?$/;
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

/**
 * Joins words into sentences (UA-63): a sentence ends at a word that ends with a sentence mark. The
 * cue runs from its first word's start to its last word's end. Returns null when there are no words.
 */
export function cuesFromWords(words: readonly TimedWord[]): SubtitleCue[] | null {
  const cues: SubtitleCue[] = [];
  let current: SubtitleCue | null = null;
  for (const word of words) {
    if (current === null) {
      current = { start: word.start, end: word.end, text: word.text };
    } else {
      const joinWithoutSpace = CJK.test(current.text.slice(-1)) || CJK.test(word.text.charAt(0));
      current.text += (joinWithoutSpace ? "" : " ") + word.text;
      current.end = word.end;
    }
    if (SENTENCE_END.test(word.text)) {
      cues.push(current);
      current = null;
    }
  }
  if (current !== null) cues.push(current);
  return cues.length > 0 ? cues : null;
}

/**
 * Subtitle creation through the Gemini `generateContent` API. The key goes in the `x-goog-api-key`
 * header and is never logged or returned (NFR-08). `fetchImpl` is injectable for tests.
 */
export class GeminiSubtitleGenerator implements SubtitleGenerator {
  constructor(
    private readonly settings: GeminiSettings,
    private readonly fetchImpl: typeof fetch = fetch,
    /** Cuts long media into pieces for a transcribe model (UA-64). Optional. */
    private readonly chunker?: AudioChunker,
  ) {}

  async createSubtitle(media: SubtitleMedia): Promise<string> {
    const transcribe = isTranscribeModel(this.settings.model);
    if (transcribe && this.chunker) return this.transcribeInChunks(media, this.chunker);

    const inlineMax = this.settings.inlineMaxBytes ?? INLINE_MAX_BYTES;
    if (media.buffer.length <= inlineMax) {
      const parts = await this.generate(
        { inline_data: { mime_type: media.mimeType, data: media.buffer.toString("base64") } },
        transcribe,
      );
      return subtitleFrom(parts, transcribe);
    }
    const file = await this.uploadFile(media);
    try {
      const active = await this.waitUntilActive(file);
      const parts = await this.generate(
        { file_data: { mime_type: media.mimeType, file_uri: active.uri } },
        transcribe,
      );
      return subtitleFrom(parts, transcribe);
    } finally {
      await this.deleteFile(file.name);
    }
  }

  /**
   * Cuts the media into pieces, asks a transcribe model for the word timestamps of each piece, adds
   * the piece's start to its times and joins the words into sentences (UA-64).
   */
  private async transcribeInChunks(media: SubtitleMedia, chunker: AudioChunker): Promise<string> {
    let chunks: Awaited<ReturnType<AudioChunker["split"]>>;
    try {
      chunks = await chunker.split(media.buffer);
    } catch (err) {
      logger.error("Audio could not be cut into pieces", { reason: errorName(err) });
      throw subtitleFailed();
    }
    const words: TimedWord[] = [];
    for (const chunk of chunks) {
      const parts = await this.generate(
        { inline_data: { mime_type: "audio/mp3", data: chunk.buffer.toString("base64") } },
        true,
      );
      for (const word of wordsOf(parts)) {
        words.push({
          text: word.text,
          start: word.start + chunk.offsetSeconds,
          end: word.end + chunk.offsetSeconds,
        });
      }
    }
    const cues = cuesFromWords(words);
    if (!cues) {
      logger.error("Gemini answer has no timed sentences");
      throw subtitleFailed();
    }
    return toWebVtt(cues);
  }

  /**
   * Sends one generateContent request with the audio part and returns the answer's parts. A
   * transcribe model gets no prompt and returns word timestamps; other models get the prompt and
   * answer with a JSON list of sentences (UA-56, UA-63).
   */
  private async generate(audioPart: unknown, transcribe: boolean): Promise<AnswerPart[]> {
    const url = `${GEMINI_BASE_URL}/models/${encodeURIComponent(this.settings.model)}:generateContent`;
    const body = transcribe
      ? {
          contents: [{ parts: [audioPart] }],
          generationConfig: {
            audioTranscriptionConfig: { wordTimestamp: true, languageCodes: [] },
          },
        }
      : { contents: [{ parts: [{ text: SUBTITLE_PROMPT }, audioPart] }] };

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": this.settings.apiKey,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.settings.timeoutMs ?? GEMINI_TIMEOUT_MS),
      });
    } catch (err) {
      logger.error("Gemini subtitle request did not complete", { reason: errorName(err) });
      throw subtitleFailed();
    }

    if (!response.ok) {
      logger.error("Gemini subtitle request failed", { status: response.status });
      throw subtitleFailed();
    }

    let answer: GeminiResponse;
    try {
      answer = (await response.json()) as GeminiResponse;
    } catch {
      throw subtitleFailed();
    }
    return answer.candidates?.[0]?.content?.parts ?? [];
  }

  /** Uploads the media with the Files API (resumable upload) and returns the stored file (UA-61). */
  private async uploadFile(media: SubtitleMedia): Promise<UploadedFile> {
    const headers = { "x-goog-api-key": this.settings.apiKey };
    const timeout = () => AbortSignal.timeout(this.settings.timeoutMs ?? GEMINI_TIMEOUT_MS);
    let start: Response;
    let done: Response;
    try {
      start = await this.fetchImpl(`${GEMINI_UPLOAD_URL}/files`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
          "X-Goog-Upload-Protocol": "resumable",
          "X-Goog-Upload-Command": "start",
          "X-Goog-Upload-Header-Content-Length": String(media.buffer.length),
          "X-Goog-Upload-Header-Content-Type": media.mimeType,
        },
        body: JSON.stringify({ file: { display_name: "dictation" } }),
        signal: timeout(),
      });
      const uploadUrl = start.headers.get("x-goog-upload-url");
      if (!start.ok || !uploadUrl) throw new Error(`upload start status ${String(start.status)}`);
      done = await this.fetchImpl(uploadUrl, {
        method: "POST",
        headers: { "X-Goog-Upload-Offset": "0", "X-Goog-Upload-Command": "upload, finalize" },
        body: new Uint8Array(media.buffer),
        signal: timeout(),
      });
    } catch (err) {
      logger.error("Gemini file upload did not complete", { reason: errorName(err) });
      throw subtitleFailed();
    }
    if (!done.ok) {
      logger.error("Gemini file upload failed", { status: done.status });
      throw subtitleFailed();
    }
    const json = (await done.json()) as { file?: UploadedFile };
    if (!json.file?.name || !json.file.uri) throw subtitleFailed();
    return json.file;
  }

  /** Polls the uploaded file until Gemini has processed it; FAILED or a timeout is an error. */
  private async waitUntilActive(file: UploadedFile): Promise<UploadedFile> {
    const deadline = Date.now() + (this.settings.timeoutMs ?? GEMINI_TIMEOUT_MS);
    let current = file;
    while (current.state !== "ACTIVE") {
      if (current.state === "FAILED" || Date.now() > deadline) throw subtitleFailed();
      await new Promise((resolve) => setTimeout(resolve, FILE_POLL_MS));
      const response = await this.fetchImpl(`${GEMINI_BASE_URL}/${file.name}`, {
        headers: { "x-goog-api-key": this.settings.apiKey },
        signal: AbortSignal.timeout(this.settings.timeoutMs ?? GEMINI_TIMEOUT_MS),
      });
      if (!response.ok) throw subtitleFailed();
      current = (await response.json()) as UploadedFile;
    }
    return current;
  }

  /** Deletes the uploaded file from Gemini after the answer. A failure is logged, not raised. */
  private async deleteFile(name: string): Promise<void> {
    try {
      await this.fetchImpl(`${GEMINI_BASE_URL}/${name}`, {
        method: "DELETE",
        headers: { "x-goog-api-key": this.settings.apiKey },
        signal: AbortSignal.timeout(this.settings.timeoutMs ?? GEMINI_TIMEOUT_MS),
      });
    } catch (err) {
      logger.error("Gemini uploaded file could not be deleted", { reason: errorName(err) });
    }
  }
}

/**
 * Used when GEMINI_API_KEY is not set. Dictation creation then answers 503 and stores nothing;
 * the app still starts without the key.
 */
export class UnconfiguredSubtitleGenerator implements SubtitleGenerator {
  createSubtitle(): Promise<string> {
    return Promise.reject(
      new AppError(
        503,
        "SERVICE_UNAVAILABLE",
        "Subtitle service is not configured (GEMINI_API_KEY)",
      ),
    );
  }
}

function errorName(err: unknown): string {
  return err instanceof Error ? err.name : "unknown";
}
