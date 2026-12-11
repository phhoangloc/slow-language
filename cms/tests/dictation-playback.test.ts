import { describe, expect, it } from "vitest";
import { playbackPercent } from "@/lib/dictation/playback";

describe("playbackPercent (FR-83)", () => {
  it("is 0 at the start and 100 at the end", () => {
    expect(playbackPercent(0, 10)).toBe(0);
    expect(playbackPercent(10, 10)).toBe(100);
  });

  it("is the share of the duration that has played", () => {
    expect(playbackPercent(2.5, 10)).toBe(25);
  });

  it("stays between 0 and 100", () => {
    expect(playbackPercent(12, 10)).toBe(100);
    expect(playbackPercent(-1, 10)).toBe(0);
  });

  it("is 0 while the duration or the position is not known", () => {
    expect(playbackPercent(0, Number.NaN)).toBe(0);
    expect(playbackPercent(0, Number.POSITIVE_INFINITY)).toBe(0);
    expect(playbackPercent(0, 0)).toBe(0);
    expect(playbackPercent(Number.NaN, 10)).toBe(0);
  });
});
