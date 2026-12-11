import { describe, expect, it } from "vitest";
import { isYoutubeUrl, YtDlpDownloader } from "../src/services/youtube-downloader.js";

describe("isYoutubeUrl (UA-65)", () => {
  it("accepts https links on the YouTube hosts", () => {
    expect(isYoutubeUrl("https://www.youtube.com/watch?v=abc")).toBe(true);
    expect(isYoutubeUrl("https://youtu.be/abc")).toBe(true);
    expect(isYoutubeUrl("https://m.youtube.com/watch?v=abc")).toBe(true);
  });

  it("refuses plain http, other hosts and text that is not a URL", () => {
    expect(isYoutubeUrl("http://www.youtube.com/watch?v=abc")).toBe(false);
    expect(isYoutubeUrl("https://example.com/youtube.com")).toBe(false);
    expect(isYoutubeUrl("https://youtube.com.evil.test/watch")).toBe(false);
    expect(isYoutubeUrl("not a link")).toBe(false);
  });
});

describe("YtDlpDownloader (FR-92)", () => {
  it("refuses a link on another host with 400 BAD_REQUEST", async () => {
    const downloader = new YtDlpDownloader("no-such-yt-dlp-binary");
    await expect(downloader.download("https://example.com/video")).rejects.toMatchObject({
      statusCode: 400,
      code: "BAD_REQUEST",
    });
  });

  it("returns YOUTUBE_DOWNLOAD_FAILED (502) when yt-dlp cannot be started", async () => {
    const downloader = new YtDlpDownloader("no-such-yt-dlp-binary");
    await expect(downloader.download("https://youtu.be/abc123")).rejects.toMatchObject({
      statusCode: 502,
      code: "YOUTUBE_DOWNLOAD_FAILED",
    });
  });
});
