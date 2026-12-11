import { describe, expect, it } from "vitest";
import { PreviewAudioStore } from "../src/services/preview-audio-store.js";

const AUDIO = { buffer: Buffer.from("mp3-bytes"), mimeType: "audio/mpeg" };

describe("PreviewAudioStore (UA-73)", () => {
  it("returns the stored audio for its id", () => {
    const store = new PreviewAudioStore(1000);
    const id = store.put(AUDIO);
    expect(store.get(id)).toEqual(AUDIO);
  });

  it("gives each put its own unguessable id", () => {
    const store = new PreviewAudioStore(1000);
    const a = store.put(AUDIO);
    const b = store.put(AUDIO);
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("returns null for an unknown id", () => {
    const store = new PreviewAudioStore(1000);
    expect(store.get("no-such-id")).toBeNull();
  });

  it("drops the audio once its time to live has passed", () => {
    let clock = 0;
    const store = new PreviewAudioStore(1000, () => clock);
    const id = store.put(AUDIO);

    clock = 999;
    expect(store.get(id)).toEqual(AUDIO);

    clock = 1000;
    expect(store.get(id)).toBeNull();
  });
});
