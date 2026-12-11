import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import {
  DICTATION_FAILED_MESSAGE,
  isMp3OrMp4File,
  isYoutubeLink,
  NOT_MP3_MESSAGE,
  previewError,
  YOUTUBE_DOWNLOAD_FAILED_MESSAGE,
} from "@/lib/dictation/messages";

describe("isYoutubeLink (FR-95, UA-65)", () => {
  it.each([
    "https://www.youtube.com/watch?v=abc123",
    "https://youtube.com/watch?v=abc123",
    "https://m.youtube.com/watch?v=abc123",
    "https://youtu.be/abc123",
  ])("accepts %s", (url) => {
    expect(isYoutubeLink(url)).toBe(true);
  });

  it.each([
    "http://www.youtube.com/watch?v=abc123",
    "https://example.com/watch?v=abc123",
    "https://youtube.com.evil.test/watch?v=abc123",
    "not a link",
    "",
  ])("refuses %s", (url) => {
    expect(isYoutubeLink(url)).toBe(false);
  });
});

describe("isMp3OrMp4File (FR-95, UA-35)", () => {
  it("accepts mp3 and mp4 names in any letter case", () => {
    expect(isMp3OrMp4File({ name: "lesson.mp3" })).toBe(true);
    expect(isMp3OrMp4File({ name: "Lesson.MP4" })).toBe(true);
  });

  it("refuses other types and names without an extension", () => {
    expect(isMp3OrMp4File({ name: "notes.txt" })).toBe(false);
    expect(isMp3OrMp4File({ name: "lesson" })).toBe(false);
    expect(NOT_MP3_MESSAGE).toBe("File must be an mp3 or mp4 file");
  });
});

describe("previewError (FR-95)", () => {
  it("shows the download message for YOUTUBE_DOWNLOAD_FAILED", () => {
    const err = new ApiError(502, "YOUTUBE_DOWNLOAD_FAILED", "raw text");
    expect(previewError(err)).toBe(YOUTUBE_DOWNLOAD_FAILED_MESSAGE);
  });

  it("shows the backend message for BAD_REQUEST", () => {
    const err = new ApiError(400, "BAD_REQUEST", "The link must be a YouTube video link");
    expect(previewError(err)).toBe("The link must be a YouTube video link");
  });

  it("never shows raw text for an unknown error or a plain Error", () => {
    expect(previewError(new ApiError(500, "SOMETHING", "stack trace"))).toBe(
      DICTATION_FAILED_MESSAGE,
    );
    expect(previewError(new Error("boom"))).toBe(DICTATION_FAILED_MESSAGE);
  });
});
