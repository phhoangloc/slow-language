import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { FfmpegAudioChunker } from "../src/services/audio-chunker.js";

const FFMPEG = "ffmpeg";
const ffmpegInstalled = spawnSync(FFMPEG, ["-version"]).status === 0;

/** Builds a 5-second test tone as a wav file with ffmpeg. */
function toneWav(): Buffer {
  const result = spawnSync(
    FFMPEG,
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=440:duration=5",
      "-f",
      "wav",
      "pipe:1",
    ],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  return result.stdout;
}

describe("FfmpegAudioChunker (UA-64)", () => {
  it.skipIf(!ffmpegInstalled)(
    "cuts a 5-second file into pieces of 2 seconds with their offsets",
    async () => {
      const chunker = new FfmpegAudioChunker(FFMPEG, 2);
      const chunks = await chunker.split(toneWav());
      expect(chunks.map((c) => c.offsetSeconds)).toEqual([0, 2, 4]);
      for (const chunk of chunks) expect(chunk.buffer.length).toBeGreaterThan(0);
    },
  );

  it.skipIf(!ffmpegInstalled)("rejects a file ffmpeg cannot read", async () => {
    const chunker = new FfmpegAudioChunker(FFMPEG, 2);
    await expect(chunker.split(Buffer.from("not media at all"))).rejects.toThrow();
  });

  it("rejects when the ffmpeg executable is missing", async () => {
    const chunker = new FfmpegAudioChunker("no-such-ffmpeg-binary", 2);
    await expect(chunker.split(Buffer.from("x"))).rejects.toThrow();
  });
});
