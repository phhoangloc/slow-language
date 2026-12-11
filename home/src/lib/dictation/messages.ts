import { ApiError } from "@/lib/api/client";

export const NOT_MP3_MESSAGE = "File must be an mp3 or mp4 file";
export const DICTATION_FAILED_MESSAGE = "Something went wrong. Try again.";
export const NOT_SAVED_MESSAGE = "The subtitle is created but not saved.";
export const YOUTUBE_LINK_MESSAGE = "The link must be a YouTube video link.";
export const YOUTUBE_DOWNLOAD_FAILED_MESSAGE =
  "The video could not be downloaded. Check the link and try again.";
export const DOWNLOADING_MESSAGE = "Downloading from YouTube… this can take a few minutes.";
export const CREATING_SUBTITLE_MESSAGE = "Creating subtitle…";
export const NO_TIMING_MESSAGE = "This dictation has no timing.";
export const DICTATION_NOT_FOUND_MESSAGE = "Dictation not found.";

/** Hosts whose https links are accepted for a YouTube dictation (UA-65). The same rule as the backend. */
const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"];

/** True for an https link on a YouTube host (FR-95, UA-65). */
export function isYoutubeLink(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && YOUTUBE_HOSTS.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** True for a file named .mp3 or .mp4, checked before upload (FR-95, UA-35). */
export function isMp3OrMp4File(file: { name: string }): boolean {
  const dot = file.name.lastIndexOf(".");
  if (dot < 0) return false;
  const extension = file.name.slice(dot + 1).toLowerCase();
  return extension === "mp3" || extension === "mp4";
}

/**
 * Turns a failed preview request into the message the page shows. Raw response bodies and stack
 * traces are never shown.
 */
export function previewError(err: unknown): string {
  if (!(err instanceof ApiError)) return DICTATION_FAILED_MESSAGE;
  switch (err.code) {
    case "SUBTITLE_FAILED":
      return "The subtitle could not be created. Try again.";
    case "FILE_TOO_LARGE":
      return "The file is larger than the allowed size (150 MB).";
    case "YOUTUBE_DOWNLOAD_FAILED":
      return YOUTUBE_DOWNLOAD_FAILED_MESSAGE;
    case "BAD_REQUEST":
      return err.message;
    case "SERVICE_UNAVAILABLE":
      return "Subtitle creation is not available right now.";
    case "NETWORK_ERROR":
      return "Backend unreachable";
    default:
      return DICTATION_FAILED_MESSAGE;
  }
}
