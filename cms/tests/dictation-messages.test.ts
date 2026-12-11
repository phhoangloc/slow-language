import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import {
  DICTATION_FAILED_MESSAGE,
  dictationError,
  isMp3File,
  isYoutubeLink,
  YOUTUBE_DOWNLOAD_FAILED_MESSAGE,
} from "@/lib/dictation/messages";

describe("isMp3File (DICTATION-01, FR-77, UA-61)", () => {
  it("accepts an mp4 video", () => {
    expect(isMp3File({ name: "Clip.MP4" })).toBe(true);
  });

  it("accepts mp3 names in any letter case", () => {
    expect(isMp3File({ name: "Lesson 1.mp3" })).toBe(true);
    expect(isMp3File({ name: "LESSON.MP3" })).toBe(true);
  });

  it("refuses other types and names without an extension", () => {
    expect(isMp3File({ name: "lesson.wav" })).toBe(false);
    expect(isMp3File({ name: "mp3" })).toBe(false);
    expect(isMp3File({ name: "archive.mp3.zip" })).toBe(false);
  });
});

describe("dictationError (FR-78)", () => {
  it("shows the duplicate-name message", () => {
    const err = new ApiError(
      409,
      "DICTATION_NAME_TAKEN",
      "A dictation with this name already exists",
    );
    expect(dictationError(err)).toBe("A dictation with this name already exists.");
  });

  it("shows the subtitle failure message", () => {
    const err = new ApiError(502, "SUBTITLE_FAILED", "The subtitle could not be created");
    expect(dictationError(err)).toBe("The subtitle could not be created. Try again.");
  });

  it("shows a readable message when the subtitle service is not configured", () => {
    const err = new ApiError(503, "SERVICE_UNAVAILABLE", "Subtitle service is not configured");
    expect(dictationError(err)).toBe("Subtitle creation is not available right now.");
  });

  it("shows the network message when the backend cannot be reached", () => {
    const err = new ApiError(0, "NETWORK_ERROR", "Backend unreachable");
    expect(dictationError(err)).toBe("Backend unreachable");
  });

  it("never shows a raw body or an unknown error's text", () => {
    const err = new ApiError(
      500,
      "INTERNAL_ERROR",
      "Invalid `prisma.dictation.findUnique()` invocation",
    );
    expect(dictationError(err)).toBe(DICTATION_FAILED_MESSAGE);
    expect(dictationError(new Error("stack trace text"))).toBe(DICTATION_FAILED_MESSAGE);
  });
});

describe("dictationError for the edit page (FR-85)", () => {
  it("shows the not-found message for an unknown dictation", () => {
    const err = new ApiError(404, "DICTATION_NOT_FOUND", "Dictation not found");
    expect(dictationError(err)).toBe("Dictation not found.");
  });
});

describe("isYoutubeLink (FR-90, UA-65)", () => {
  it("accepts https links on the YouTube hosts", () => {
    expect(isYoutubeLink("https://www.youtube.com/watch?v=abc")).toBe(true);
    expect(isYoutubeLink("https://youtu.be/abc")).toBe(true);
    expect(isYoutubeLink("https://M.YOUTUBE.com/watch?v=abc")).toBe(true);
  });

  it("refuses http, other hosts, look-alike hosts and text that is not a link", () => {
    expect(isYoutubeLink("http://youtu.be/abc")).toBe(false);
    expect(isYoutubeLink("https://example.com/watch?v=abc")).toBe(false);
    expect(isYoutubeLink("https://youtube.com.evil.test/watch")).toBe(false);
    expect(isYoutubeLink("youtube video")).toBe(false);
  });
});

describe("dictationError for a YouTube download (FR-90)", () => {
  it("shows the download message for YOUTUBE_DOWNLOAD_FAILED", () => {
    const err = new ApiError(502, "YOUTUBE_DOWNLOAD_FAILED", "raw");
    expect(dictationError(err)).toBe(YOUTUBE_DOWNLOAD_FAILED_MESSAGE);
  });
});
