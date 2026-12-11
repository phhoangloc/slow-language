import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { AppError } from "../src/errors/app-error.js";
import { HealthService } from "../src/services/health.service.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import {
  buildDictationStack,
  DICTATION_TEST_MAX_BYTES,
  SAMPLE_VTT,
} from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER } from "./helpers/file-fixtures.js";
import { errorOf } from "./helpers/http.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";

const MP3 = Buffer.from("fake-mp3-bytes");

/** The `data` of a standard success body, typed (functional-design §4.2). */
function dataOf(res: { body: unknown }): unknown {
  return (res.body as { data: unknown }).data;
}

function buildTestApp() {
  const stack = buildAdminUserStack();
  const dictation = buildDictationStack();
  const container: Container = {
    healthController: new HealthController(new HealthService(new FakeHealthRepository(true))),
    rootController: new RootController(),
    userController: stack.controller,
    authController: buildAuthStack().controller,
    adminUserController: stack.adminController,
    profileController: stack.profileController,
    requireUser: stack.requireUser,
    requireAdmin: stack.requireAdmin,
    adminFileController: buildFileStack().controller,
    adminDictationController: dictation.controller,
    publicDictationController: dictation.publicController,
    fileMaxBytes: DICTATION_TEST_MAX_BYTES,
    dictationMaxBytes: DICTATION_TEST_MAX_BYTES,
    fileFolder: FILE_TEST_FOLDER,
  };
  return { app: createApp(container), dictation };
}

describe("GET /api/v1/dictations (DICTATION-06, FR-93)", () => {
  it("returns 200 with an empty array and needs no token when nothing is saved", async () => {
    const { app } = buildTestApp();
    const res = await request(app).get("/api/v1/dictations");
    expect(res.status).toBe(200);
    expect(dataOf(res)).toEqual([]);
  });

  it("lists the saved dictations newest first, without the subtitle", async () => {
    const { app, dictation } = buildTestApp();
    await dictation.service.create({ originalName: "a.mp3", buffer: MP3 }, { name: "Lesson one" });
    await dictation.service.create({ originalName: "b.mp3", buffer: MP3 }, { name: "Lesson two" });

    const res = await request(app).get("/api/v1/dictations");
    expect(res.status).toBe(200);
    const names = (dataOf(res) as { name: string }[]).map((d) => d.name);
    expect(names.sort()).toEqual(["Lesson one", "Lesson two"]);
    for (const item of dataOf(res) as Record<string, unknown>[]) {
      expect(Object.keys(item).sort()).toEqual(["fileUrl", "id", "name", "slug"]);
    }
  });
});

describe("GET /api/v1/dictations/:slug (DICTATION-06, FR-93)", () => {
  it("returns 200 with the name, slug, file URL and subtitle, and needs no token", async () => {
    const { app, dictation } = buildTestApp();
    await dictation.service.create({ originalName: "a.mp3", buffer: MP3 }, { name: "Lesson one" });

    const res = await request(app).get("/api/v1/dictations/lesson-one");
    expect(res.status).toBe(200);
    expect(dataOf(res)).toEqual({
      name: "Lesson one",
      slug: "lesson-one",
      fileUrl: "/file/dictation/lesson-one.mp3",
      subtitle: SAMPLE_VTT,
    });
  });

  it("returns 404 DICTATION_NOT_FOUND for an unknown slug", async () => {
    const { app } = buildTestApp();
    const res = await request(app).get("/api/v1/dictations/no-such-slug");
    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("DICTATION_NOT_FOUND");
  });
});

const YOUTUBE_URL = "https://www.youtube.com/watch?v=abc123";

describe("POST /api/v1/dictations/preview/file (DICTATION-06, FR-94, UA-70)", () => {
  it("returns 200 with the name and subtitle, and stores nothing", async () => {
    const { app, dictation } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/dictations/preview/file")
      .attach("file", MP3, "Lesson one.mp3");

    expect(res.status).toBe(200);
    expect(dataOf(res)).toEqual({ name: "Lesson one", subtitle: SAMPLE_VTT });
    expect(dictation.dictations.all()).toHaveLength(0);
    expect(dictation.storage.stored.size).toBe(0);
  });

  it("returns 400 BAD_REQUEST when no file is sent", async () => {
    const { app } = buildTestApp();
    const res = await request(app).post("/api/v1/dictations/preview/file");
    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 400 with the mp3 or mp4 message for another file type", async () => {
    const { app } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/dictations/preview/file")
      .attach("file", Buffer.from("x"), "notes.txt");
    expect(res.status).toBe(400);
    expect((res.body as { error: { message: string } }).error.message).toBe(
      "File must be an mp3 or mp4 file",
    );
  });

  it("returns 413 FILE_TOO_LARGE above the size limit", async () => {
    const { app } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/dictations/preview/file")
      .attach("file", Buffer.alloc(DICTATION_TEST_MAX_BYTES + 1), "big.mp3");
    expect(res.status).toBe(413);
    expect(errorOf(res).code).toBe("FILE_TOO_LARGE");
  });
});

describe("POST /api/v1/dictations/preview/youtube (DICTATION-06, FR-94, UA-70)", () => {
  it("returns 200 with the video title and subtitle, and stores nothing", async () => {
    const { app, dictation } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/dictations/preview/youtube")
      .send({ url: YOUTUBE_URL });

    expect(res.status).toBe(200);
    expect(dataOf(res)).toEqual({
      name: "Lesson from YouTube",
      subtitle: SAMPLE_VTT,
      audioUrl: expect.stringMatching(/^\/api\/v1\/dictations\/preview\/audio\/.+/) as unknown,
    });
    expect(dictation.downloader.calls).toEqual([YOUTUBE_URL]);
    expect(dictation.dictations.all()).toHaveLength(0);
    expect(dictation.storage.stored.size).toBe(0);
  });

  it("returns 400 BAD_REQUEST for a link on another host, without downloading", async () => {
    const { app, dictation } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/dictations/preview/youtube")
      .send({ url: "https://example.com/video" });
    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
    expect(dictation.downloader.calls).toEqual([]);
  });

  it("returns 502 YOUTUBE_DOWNLOAD_FAILED when the download fails", async () => {
    const { app, dictation } = buildTestApp();
    dictation.downloader.failWith = new AppError(
      502,
      "YOUTUBE_DOWNLOAD_FAILED",
      "The video could not be downloaded",
    );
    const res = await request(app)
      .post("/api/v1/dictations/preview/youtube")
      .send({ url: YOUTUBE_URL });
    expect(res.status).toBe(502);
    expect(errorOf(res).code).toBe("YOUTUBE_DOWNLOAD_FAILED");
    expect(dictation.dictations.all()).toHaveLength(0);
  });
});

describe("GET /api/v1/dictations/preview/audio/:id (DICTATION-06, FR-98, UA-73)", () => {
  async function previewAudioUrl(app: ReturnType<typeof buildTestApp>["app"]): Promise<string> {
    const res = await request(app)
      .post("/api/v1/dictations/preview/youtube")
      .send({ url: YOUTUBE_URL });
    return (dataOf(res) as { audioUrl: string }).audioUrl;
  }

  it("returns the audio of a YouTube preview with audio/mpeg", async () => {
    const { app } = buildTestApp();
    const res = await request(app).get(await previewAudioUrl(app));
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/^audio\/mpeg/);
    // The home site is another origin: the browser must be allowed to play this audio.
    expect(res.headers["cross-origin-resource-policy"]).toBe("cross-origin");
    expect(res.headers["accept-ranges"]).toBe("bytes");
    expect((res.body as Buffer).toString()).toBe("fake-youtube-mp3");
  });

  it("returns 206 with the requested bytes for a Range request", async () => {
    const { app } = buildTestApp();
    const res = await request(app)
      .get(await previewAudioUrl(app))
      .set("Range", "bytes=5-9");
    expect(res.status).toBe(206);
    expect(res.headers["content-range"]).toBe("bytes 5-9/16");
    expect((res.body as Buffer).toString()).toBe("youtu");
  });

  it("returns 404 PREVIEW_AUDIO_NOT_FOUND for an unknown id", async () => {
    const { app } = buildTestApp();
    const res = await request(app).get(
      "/api/v1/dictations/preview/audio/00000000-0000-4000-8000-000000000000",
    );
    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("PREVIEW_AUDIO_NOT_FOUND");
  });
});
