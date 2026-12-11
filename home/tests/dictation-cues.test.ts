import { describe, expect, it } from "vitest";
import { buildVtt, type Cue, parseCues, timeToSeconds } from "@/lib/dictation/cues";

const VTT =
  "WEBVTT\n\n00:00:00.091 --> 00:00:00.391\nHello.\n\n00:00:01.251 --> 00:00:03.421\nThis is a test,\nthat is all.";

describe("parseCues (FR-85)", () => {
  it("reads the times and the text of every cue, joining multi-line text", () => {
    expect(parseCues(VTT)).toEqual([
      { start: "00:00:00.091", end: "00:00:00.391", text: "Hello." },
      { start: "00:00:01.251", end: "00:00:03.421", text: "This is a test, that is all." },
    ]);
  });

  it("returns null for a plain-text subtitle (UA-54)", () => {
    expect(parseCues("Hello there. How are you?")).toBeNull();
  });

  it("reads a cue whose end time has settings after it", () => {
    const cues = parseCues("WEBVTT\n\n00:01.000 --> 00:02.000 align:start\nHi.");
    expect(cues).toEqual([{ start: "00:01.000", end: "00:02.000", text: "Hi." }]);
  });
});

describe("buildVtt (UA-57)", () => {
  it("writes WEBVTT and one block per cue, and reads back the same cues", () => {
    const cues: Cue[] = [
      { start: "00:00:00.091", end: "00:00:00.391", text: "Hello." },
      { start: "00:00:01.251", end: "00:00:03.421", text: "Edited sentence." },
    ];
    const vtt = buildVtt(cues);
    expect(vtt.startsWith("WEBVTT\n\n00:00:00.091 --> 00:00:00.391\nHello.")).toBe(true);
    expect(parseCues(vtt)).toEqual(cues);
  });
});

describe("timeToSeconds (FR-86)", () => {
  it("reads hours, minutes and seconds with milliseconds", () => {
    expect(timeToSeconds("00:00:01.250")).toBeCloseTo(1.25);
    expect(timeToSeconds("01:02:03.500")).toBeCloseTo(3723.5);
    expect(timeToSeconds("02.500")).toBeCloseTo(2.5);
  });

  it("returns NaN for a time that cannot be read", () => {
    expect(Number.isNaN(timeToSeconds("later"))).toBe(true);
  });
});

describe("sentences of a new dictation (FR-91)", () => {
  it("reads every sentence of the subtitle returned by the create API, in order", () => {
    const subtitle =
      "WEBVTT\n\n00:00:00.040 --> 00:00:02.540\nFirst sentence.\n\n00:00:02.820 --> 00:00:07.420\nSecond sentence.";
    expect(parseCues(subtitle)).toEqual([
      { start: "00:00:00.040", end: "00:00:02.540", text: "First sentence." },
      { start: "00:00:02.820", end: "00:00:07.420", text: "Second sentence." },
    ]);
  });
});
