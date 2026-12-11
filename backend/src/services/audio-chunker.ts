import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** Length of one piece sent to Gemini, in seconds (UA-64). */
export const CHUNK_SECONDS = 600;

/** One piece of the audio: its start in the whole file and its mp3 bytes (UA-64). */
export interface AudioChunk {
  offsetSeconds: number;
  buffer: Buffer;
}

/** Splits an audio or video file into mp3 pieces. Services depend on this interface (DIP). */
export interface AudioChunker {
  split(media: Buffer): Promise<AudioChunk[]>;
}

/**
 * Cuts the audio of a file with ffmpeg into mp3 pieces of `chunkSeconds`, 16 kHz mono (UA-64). A
 * video file keeps only its sound. The pieces are small enough to send inline.
 */
export class FfmpegAudioChunker implements AudioChunker {
  constructor(
    private readonly ffmpegPath: string,
    private readonly chunkSeconds: number = CHUNK_SECONDS,
  ) {}

  async split(media: Buffer): Promise<AudioChunk[]> {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), "dictation_"));
    try {
      const input = path.join(folder, "input");
      fs.writeFileSync(input, media);
      const total = await this.duration(input);
      const count = Math.max(1, Math.ceil(total / this.chunkSeconds));
      const chunks: AudioChunk[] = [];
      for (let i = 0; i < count; i++) {
        const offsetSeconds = i * this.chunkSeconds;
        const out = path.join(folder, `chunk${String(i)}.mp3`);
        await this.run([
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          "-ss",
          String(offsetSeconds),
          "-t",
          String(this.chunkSeconds),
          "-i",
          input,
          "-vn",
          "-ac",
          "1",
          "-ar",
          "16000",
          "-b:a",
          "48k",
          out,
        ]);
        chunks.push({ offsetSeconds, buffer: fs.readFileSync(out) });
      }
      return chunks;
    } finally {
      fs.rmSync(folder, { recursive: true, force: true });
    }
  }

  /** Length of the file in seconds, read from the "Duration:" line that ffmpeg prints. */
  private duration(input: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const child = spawn(this.ffmpegPath, ["-hide_banner", "-i", input]);
      let stderr = "";
      child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
      child.on("error", reject);
      child.on("close", () => {
        const m = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
        if (!m) reject(new Error("Could not read the media duration"));
        else resolve(Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]));
      });
    });
  }

  private run(args: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const child = spawn(this.ffmpegPath, args);
      let stderr = "";
      child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
      child.on("error", reject);
      child.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`ffmpeg failed: ${stderr.trim().slice(-300)}`));
      });
    });
  }
}
