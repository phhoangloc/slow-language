import { describe, expect, it } from "vitest";
import { AppError } from "../src/errors/app-error.js";
import {
  buildDictationStack,
  DICTATION_TEST_MAX_BYTES,
  SAMPLE_VTT,
} from "./helpers/dictation-fixtures.js";

const MP3 = Buffer.from("fake-mp3-bytes");

function upload(originalName = "Lesson 1.mp3", buffer = MP3) {
  return { originalName, buffer };
}

describe("DictationService.create (DICTATION-01, FR-74 … FR-76)", () => {
  it("stores the mp3 under dictation/<slug>.mp3 and saves the row with the subtitle", async () => {
    const stack = buildDictationStack();

    const view = await stack.service.create(upload(), {});

    expect(view).toMatchObject({
      name: "Lesson 1",
      slug: "lesson-1",
      fileUrl: "/file/dictation/lesson-1.mp3",
      imageUrl: null,
      subtitle: SAMPLE_VTT,
    });
    expect(stack.storage.stored.get("lesson-1.mp3")).toEqual(MP3);
    expect(stack.subtitles.lastAudio).toEqual(MP3);
    expect(stack.dictations.all()).toHaveLength(1);
  });

  it("uses the given name and derives the slug from it", async () => {
    const stack = buildDictationStack();

    const view = await stack.service.create(upload(), { name: "Bài 1" });

    expect(view).toMatchObject({
      name: "Bài 1",
      slug: "bai-1",
      fileUrl: "/file/dictation/bai-1.mp3",
    });
  });

  it("refuses a file that is not an mp3 and neither calls Gemini nor writes", async () => {
    const stack = buildDictationStack();

    await expect(stack.service.create(upload("lesson.wav"), {})).rejects.toMatchObject({
      statusCode: 400,
      code: "BAD_REQUEST",
      message: "File must be an mp3 or mp4 file",
    });
    expect(stack.subtitles.calls).toBe(0);
    expect(stack.storage.stored.size).toBe(0);
  });

  it("refuses an mp3 over FILE_MAX_BYTES with 413 and writes nothing", async () => {
    const stack = buildDictationStack();
    const big = Buffer.alloc(DICTATION_TEST_MAX_BYTES + 1);

    await expect(stack.service.create(upload("big.mp3", big), {})).rejects.toMatchObject({
      statusCode: 413,
      code: "FILE_TOO_LARGE",
    });
    expect(stack.subtitles.calls).toBe(0);
    expect(stack.storage.stored.size).toBe(0);
  });

  it("refuses a name that is already used before Gemini is called", async () => {
    const stack = buildDictationStack();
    await stack.service.create(upload(), {});

    const second = stack.service.create(upload(), {});

    await expect(second).rejects.toBeInstanceOf(AppError);
    await expect(second).rejects.toMatchObject({
      statusCode: 409,
      code: "DICTATION_NAME_TAKEN",
    });
    expect(stack.subtitles.calls).toBe(1);
    expect(stack.dictations.all()).toHaveLength(1);
  });

  it("stores nothing when the subtitle cannot be created", async () => {
    const stack = buildDictationStack();
    stack.subtitles.failWith = new AppError(
      502,
      "SUBTITLE_FAILED",
      "The subtitle could not be created",
    );

    await expect(stack.service.create(upload(), {})).rejects.toMatchObject({
      statusCode: 502,
      code: "SUBTITLE_FAILED",
    });
    expect(stack.storage.stored.size).toBe(0);
    expect(stack.dictations.all()).toHaveLength(0);
  });

  it("removes the stored mp3 when the row cannot be saved", async () => {
    const stack = buildDictationStack();
    stack.dictations.failCreate = true;

    await expect(stack.service.create(upload(), {})).rejects.toThrow("database write failed");
    expect(stack.storage.stored.size).toBe(0);
    expect(stack.dictations.all()).toHaveLength(0);
  });
});

describe("DictationService list and get (DICTATION-02, FR-79, FR-80)", () => {
  it("lists dictations newest first", async () => {
    const stack = buildDictationStack();
    await stack.service.create(upload("First.mp3"), {});
    await stack.service.create(upload("Second.mp3"), {});

    const names = (await stack.service.list()).map((d) => d.name);

    expect(names).toEqual(["Second", "First"]);
  });

  it("returns an empty list when there are no dictations", async () => {
    const stack = buildDictationStack();
    await expect(stack.service.list()).resolves.toEqual([]);
  });

  it("gets one dictation by id", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.create(upload("One.mp3"), {});

    await expect(stack.service.get(created.id)).resolves.toMatchObject({
      id: created.id,
      name: "One",
      subtitle: SAMPLE_VTT,
    });
  });

  it("throws DICTATION_NOT_FOUND for an unknown id", async () => {
    const stack = buildDictationStack();
    await expect(stack.service.get(999)).rejects.toMatchObject({
      statusCode: 404,
      code: "DICTATION_NOT_FOUND",
      message: "Dictation not found",
    });
  });
});

describe("DictationService.update (DICTATION-03, FR-84)", () => {
  it("renames a dictation and keeps its slug and file URL (UA-49)", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.create(upload("First.mp3"), {});

    const updated = await stack.service.update(created.id, { name: "Renamed lesson" });

    expect(updated.name).toBe("Renamed lesson");
    expect(updated.slug).toBe(created.slug);
    expect(updated.fileUrl).toBe(created.fileUrl);
    expect(updated.subtitle).toBe(created.subtitle);
  });

  it("changes only the subtitle when no name is sent", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.create(upload("Keep.mp3"), {});

    const updated = await stack.service.update(created.id, { subtitle: "Corrected text." });

    expect(updated.subtitle).toBe("Corrected text.");
    expect(updated.name).toBe(created.name);
  });

  it("accepts its own current name", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.create(upload("Same.mp3"), {});

    await expect(stack.service.update(created.id, { name: created.name })).resolves.toMatchObject({
      name: created.name,
    });
  });

  it("throws DICTATION_NAME_TAKEN and changes nothing when another dictation has the slug", async () => {
    const stack = buildDictationStack();
    await stack.service.create(upload("Taken.mp3"), {});
    const other = await stack.service.create(upload("Other.mp3"), {});

    await expect(stack.service.update(other.id, { name: "Taken" })).rejects.toMatchObject({
      statusCode: 409,
      code: "DICTATION_NAME_TAKEN",
    });
    await expect(stack.service.get(other.id)).resolves.toMatchObject({ name: "Other" });
  });

  it("throws DICTATION_NOT_FOUND for an unknown id", async () => {
    const stack = buildDictationStack();
    await expect(stack.service.update(999, { subtitle: "x" })).rejects.toMatchObject({
      statusCode: 404,
      code: "DICTATION_NOT_FOUND",
    });
  });
});

describe("DictationService.remove (DICTATION-04, FR-87)", () => {
  it("removes the row and the mp3 file", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.create(upload("Gone.mp3"), {});
    expect(stack.storage.stored.size).toBe(1);

    await expect(stack.service.remove(created.id)).resolves.toEqual({ id: created.id });

    await expect(stack.service.get(created.id)).rejects.toMatchObject({
      code: "DICTATION_NOT_FOUND",
    });
    expect(stack.storage.stored.size).toBe(0);
  });

  it("throws DICTATION_NOT_FOUND for an unknown id and removes nothing", async () => {
    const stack = buildDictationStack();
    await stack.service.create(upload("Keep.mp3"), {});

    await expect(stack.service.remove(999)).rejects.toMatchObject({
      statusCode: 404,
      code: "DICTATION_NOT_FOUND",
    });
    expect(stack.storage.stored.size).toBe(1);
  });
});

describe("DictationService.create with mp4 (UA-35, UA-61)", () => {
  it("accepts an mp4, stores it with the mp4 extension and sends video/mp4 to Gemini", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.create(upload("Clip.mp4", Buffer.from("fake-mp4")), {});

    expect(created.fileUrl).toBe("/file/dictation/clip.mp4");
    expect(stack.storage.stored.has("clip.mp4")).toBe(true);
    expect(stack.subtitles.lastMimeType).toBe("video/mp4");
  });

  it("sends audio/mp3 for an mp3", async () => {
    const stack = buildDictationStack();
    await stack.service.create(upload("Song.mp3"), {});
    expect(stack.subtitles.lastMimeType).toBe("audio/mp3");
  });

  it("refuses an mp4 over DICTATION_MAX_BYTES before calling Gemini", async () => {
    const stack = buildDictationStack();
    const tooBig = Buffer.alloc(DICTATION_TEST_MAX_BYTES + 1);
    await expect(stack.service.create(upload("Big.mp4", tooBig), {})).rejects.toMatchObject({
      statusCode: 413,
      code: "FILE_TOO_LARGE",
    });
    expect(stack.subtitles.calls).toBe(0);
  });

  it("removes the stored mp4 when the dictation is deleted", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.create(upload("Gone.mp4", Buffer.from("fake-mp4")), {});
    await stack.service.remove(created.id);
    expect(stack.storage.stored.size).toBe(0);
  });
});

describe("DictationService.createFromYoutube (DICTATION-05, FR-89)", () => {
  const LINK = "https://www.youtube.com/watch?v=abc123";

  it("downloads the link and stores the audio as mp3 named after the title", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.createFromYoutube(LINK, {});

    expect(stack.downloader.calls).toEqual([LINK]);
    expect(created.name).toBe("Lesson from YouTube");
    expect(created.fileUrl).toBe("/file/dictation/lesson-from-youtube.mp3");
    expect(stack.storage.stored.has("lesson-from-youtube.mp3")).toBe(true);
    expect(stack.subtitles.lastMimeType).toBe("audio/mp3");
  });

  it("uses the name given in the request", async () => {
    const stack = buildDictationStack();
    const created = await stack.service.createFromYoutube(LINK, { name: "My Clip" });
    expect(created.name).toBe("My Clip");
    expect(created.fileUrl).toBe("/file/dictation/my-clip.mp3");
  });

  it("refuses a link on another host before downloading anything", async () => {
    const stack = buildDictationStack();
    await expect(
      stack.service.createFromYoutube("https://example.com/video", {}),
    ).rejects.toMatchObject({ statusCode: 400, code: "BAD_REQUEST" });
    expect(stack.downloader.calls).toHaveLength(0);
  });

  it("returns YOUTUBE_DOWNLOAD_FAILED (502) and stores nothing when the download fails", async () => {
    const stack = buildDictationStack();
    stack.downloader.failWith = new AppError(
      502,
      "YOUTUBE_DOWNLOAD_FAILED",
      "The video could not be downloaded",
    );
    await expect(stack.service.createFromYoutube(LINK, {})).rejects.toMatchObject({
      statusCode: 502,
      code: "YOUTUBE_DOWNLOAD_FAILED",
    });
    expect(stack.dictations.all()).toHaveLength(0);
    expect(stack.storage.stored.size).toBe(0);
  });

  it("returns 413 and stores nothing when the audio is over the limit", async () => {
    const stack = buildDictationStack();
    stack.downloader.audio = { title: "Long", buffer: Buffer.alloc(DICTATION_TEST_MAX_BYTES + 1) };
    await expect(stack.service.createFromYoutube(LINK, {})).rejects.toMatchObject({
      statusCode: 413,
      code: "FILE_TOO_LARGE",
    });
    expect(stack.subtitles.calls).toBe(0);
    expect(stack.dictations.all()).toHaveLength(0);
  });

  it("returns 409 when the name is already used", async () => {
    const stack = buildDictationStack();
    await stack.service.createFromYoutube(LINK, {});
    await expect(stack.service.createFromYoutube(LINK, {})).rejects.toMatchObject({
      statusCode: 409,
      code: "DICTATION_NAME_TAKEN",
    });
  });
});
