import { ApiError } from "@/lib/api/client";
import { extensionOf } from "@/lib/files/format";

export const NOT_MP3_MESSAGE = "File must be an mp3 or mp4 file";
export const DICTATION_CREATED_MESSAGE = "Dictation has been created.";
export const DICTATION_FAILED_MESSAGE = "Something went wrong. Try again.";
export const DICTATION_SAVED_MESSAGE = "Dictation has been saved.";
export const DICTATION_NOT_FOUND_MESSAGE = "Dictation not found.";
export const DICTATION_DELETED_MESSAGE = "Dictation has been deleted.";
export const YOUTUBE_LINK_MESSAGE = "The link must be a YouTube video link.";
export const YOUTUBE_DOWNLOAD_FAILED_MESSAGE =
  "The video could not be downloaded. Check the link and try again.";
export const DICTATION_NO_TIMING_MESSAGE =
  "This dictation has no timing. Create it again to play sentences.";

/** Hosts whose https links are accepted for a YouTube dictation (UA-65). The same rule as the backend. */
const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"];

/** True for an https link on a YouTube host (FR-90, UA-65). */
export function isYoutubeLink(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && YOUTUBE_HOSTS.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** The file types a dictation accepts: mp3 or mp4 (UA-35, UA-61). The same rule as the backend. */
export const DICTATION_EXTENSIONS = ["mp3", "mp4"] as const;

/** True for an mp3 or mp4 file (DICTATION-01, FR-77). */
export function isMp3File(file: { name: string }): boolean {
  return (DICTATION_EXTENSIONS as readonly string[]).includes(extensionOf(file.name));
}

/**
 * Turns a failure of the create dictation request into the message the form shows (FR-78). Raw
 * response bodies and stack traces are never shown.
 */
export function dictationError(err: unknown): string {
  if (!(err instanceof ApiError)) return DICTATION_FAILED_MESSAGE;
  switch (err.code) {
    case "DICTATION_NAME_TAKEN":
      return "A dictation with this name already exists.";
    case "DICTATION_NOT_FOUND":
      return DICTATION_NOT_FOUND_MESSAGE;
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
    case "UNAUTHORIZED":
      return "Sign in as an administrator to create a dictation.";
    case "NETWORK_ERROR":
      return "Backend unreachable";
    default:
      return DICTATION_FAILED_MESSAGE;
  }
}
