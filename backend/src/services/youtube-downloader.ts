import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { logger } from "../config/logger.js";
import { AppError } from "../errors/app-error.js";

/** Hosts whose links are accepted for a YouTube download (UA-65). */
export const YOUTUBE_HOSTS: readonly string[] = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
];

/** Longest time one yt-dlp run may take (FR-92). */
export const DOWNLOAD_TIMEOUT_MS = 10 * 60 * 1000;

/** The audio of one video: its title and its mp3 bytes (FR-92). */
export interface YoutubeAudio {
  title: string;
  buffer: Buffer;
}

/** Downloads the audio of one YouTube video. Services depend on this interface (DIP). */
export interface YoutubeDownloader {
  download(url: string): Promise<YoutubeAudio>;
}

/** True for an https link on one of the YOUTUBE_HOSTS (UA-65). */
export function isYoutubeUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && YOUTUBE_HOSTS.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Downloads the audio of one video with `yt-dlp` (FR-92, UA-66). The arguments are passed to the
 * process directly, never through a shell, and the URL comes after `--`. A playlist link downloads
 * one video (`--no-playlist`). The run is stopped after `timeoutMs`.
 */
export class YtDlpDownloader implements YoutubeDownloader {
  constructor(
    private readonly ytDlpPath: string,
    private readonly timeoutMs: number = DOWNLOAD_TIMEOUT_MS,
  ) {}

  async download(url: string): Promise<YoutubeAudio> {
    if (!isYoutubeUrl(url)) {
      throw new AppError(400, "BAD_REQUEST", "The link must be a YouTube video link");
    }
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), "youtube_"));
    try {
      const title = (
        await this.run([
          "--no-playlist",
          "--no-warnings",
          "--skip-download",
          "--print",
          "title",
          "--",
          url,
        ])
      ).trim();
      await this.run([
        "--no-playlist",
        "--no-warnings",
        "-x",
        "--audio-format",
        "mp3",
        "-o",
        path.join(folder, "audio.%(ext)s"),
        "--",
        url,
      ]);
      const file = fs.readdirSync(folder).find((name) => name.endsWith(".mp3"));
      if (!file) throw new Error("yt-dlp produced no mp3 file");
      return { title, buffer: fs.readFileSync(path.join(folder, file)) };
    } catch (err) {
      if (err instanceof AppError) throw err;
      logger.error("YouTube audio could not be downloaded", { reason: errorName(err) });
      throw new AppError(502, "YOUTUBE_DOWNLOAD_FAILED", "The video could not be downloaded");
    } finally {
      fs.rmSync(folder, { recursive: true, force: true });
    }
  }

  /** Runs yt-dlp with the arguments and returns its standard output. */
  private run(args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = spawn(this.ytDlpPath, args, { windowsHide: true });
      let stdout = "";
      let stderr = "";
      const timer = setTimeout(() => child.kill(), this.timeoutMs);
      child.stdout.on("data", (d: Buffer) => (stdout += d.toString()));
      child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
      child.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
      child.on("close", (code, signal) => {
        clearTimeout(timer);
        if (signal) reject(new Error(`yt-dlp stopped by ${signal}`));
        else if (code === 0) resolve(stdout);
        else reject(new Error(`yt-dlp failed: ${stderr.trim().slice(-300)}`));
      });
    });
  }
}

function errorName(err: unknown): string {
  return err instanceof Error ? err.name : "unknown";
}
