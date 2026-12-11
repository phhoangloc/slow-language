import { randomUUID } from "node:crypto";

/** The audio of a YouTube preview: the mp3 bytes and the MIME type sent to the browser (FR-98). */
export interface PreviewAudio {
  buffer: Buffer;
  mimeType: string;
}

interface Entry {
  audio: PreviewAudio;
  expiresAt: number;
}

/**
 * Holds the audio of YouTube previews in memory for a short time, so the create modal can play the
 * sentences (UA-73). It is never written to the database or the dictation folder (UA-70). Entries
 * are dropped after `ttlMs`, and everything is lost on a restart.
 */
export class PreviewAudioStore {
  private readonly entries = new Map<string, Entry>();

  constructor(
    private readonly ttlMs: number,
    private readonly now: () => number = () => Date.now(),
  ) {}

  /** Stores the audio and returns its id (an unguessable UUID). */
  put(audio: PreviewAudio): string {
    this.purge();
    const id = randomUUID();
    this.entries.set(id, { audio, expiresAt: this.now() + this.ttlMs });
    return id;
  }

  /** The audio for an id, or null when it is unknown or expired. */
  get(id: string): PreviewAudio | null {
    this.purge();
    return this.entries.get(id)?.audio ?? null;
  }

  private purge(): void {
    const current = this.now();
    for (const [id, entry] of this.entries) {
      if (entry.expiresAt <= current) this.entries.delete(id);
    }
  }
}
