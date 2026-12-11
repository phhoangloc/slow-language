import { describe, expect, it } from "vitest";
import { joinSentences, splitSentences } from "@/lib/dictation/sentences";

describe("splitSentences (UA-50)", () => {
  it("splits after ., ! and ? followed by a space", () => {
    expect(splitSentences("Hello there. How are you? Fine!")).toEqual([
      "Hello there.",
      "How are you?",
      "Fine!",
    ]);
  });

  it("treats line breaks as spaces", () => {
    expect(splitSentences("First line\nstill first.\nSecond one.")).toEqual([
      "First line still first.",
      "Second one.",
    ]);
  });

  it("returns no sentences for an empty subtitle", () => {
    expect(splitSentences("   ")).toEqual([]);
  });
});

describe("joinSentences (UA-50)", () => {
  it("joins with one space and drops empty sentences", () => {
    expect(joinSentences(["Hello.", "  ", " World. "])).toBe("Hello. World.");
  });

  it("gives back the normalised text after a split", () => {
    const text = "One.  Two?\nThree!";
    expect(joinSentences(splitSentences(text))).toBe("One. Two? Three!");
  });
});
