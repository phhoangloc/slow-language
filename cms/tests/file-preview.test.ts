import { describe, expect, it } from "vitest";
import {
  extensionOf,
  FILE_ACCEPT,
  formatSize,
  isAudioExtension,
  isImageExtension,
} from "@/lib/files/format";

describe("file preview rules (FR-69, FR-70)", () => {
  it("shows the image itself only for the image types", () => {
    for (const ext of ["png", "jpg", "jpeg", "gif", "webp", "PNG"]) {
      expect(isImageExtension(ext)).toBe(true);
    }
    for (const ext of ["pdf", "txt", "zip", "svg", ""]) {
      expect(isImageExtension(ext)).toBe(false);
    }
  });

  it("reads the lower-case extension from a file name", () => {
    expect(extensionOf("Ảnh bìa.PNG")).toBe("png");
    expect(extensionOf("ban.ghi.chu.md")).toBe("md");
    expect(extensionOf("README")).toBe("");
    expect(extensionOf(".env")).toBe("");
  });

  it("formats sizes as bytes, KB or MB", () => {
    expect(formatSize(512)).toBe("512 B");
    expect(formatSize(2048)).toBe("2.0 KB");
    expect(formatSize(1024 * 1024 * 3)).toBe("3.0 MB");
  });

  it("shows a music note for mp3 and not for images", () => {
    expect(isAudioExtension("mp3")).toBe(true);
    expect(isAudioExtension("MP3")).toBe(true);
    expect(isAudioExtension("png")).toBe(false);
  });

  it("accepts mp3 in the picker", () => {
    expect(FILE_ACCEPT).toContain(".mp3");
  });

  it("accepts the same types as the backend and not SVG", () => {
    expect(FILE_ACCEPT).toContain(".png");
    expect(FILE_ACCEPT).toContain(".zip");
    expect(FILE_ACCEPT).not.toContain(".svg");
  });
});
