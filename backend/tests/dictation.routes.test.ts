import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { AppError } from "../src/errors/app-error.js";
import { DictationService } from "../src/services/dictation.service.js";
import { HealthService } from "../src/services/health.service.js";
import { UnconfiguredSubtitleGenerator } from "../src/services/subtitle-generator.js";
import { AdminDictationController } from "../src/controllers/admin-dictation.controller.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import {
  buildDictationStack,
  DICTATION_TEST_MAX_BYTES,
  FakeDictationRepository,
  FakeYoutubeDownloader,
  SAMPLE_VTT,
} from "./helpers/dictation-fixtures.js";
import { buildFileStack, FakeFileStorage, FILE_TEST_FOLDER } from "./helpers/file-fixtures.js";
import { errorOf } from "./helpers/http.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";

const MP3 = Buffer.from("fake-mp3-bytes");

function buildTestApp(controller?: AdminDictationController) {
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
    adminDictationController: controller ?? dictation.controller,
    publicDictationController: dictation.publicController,
    fileMaxBytes: DICTATION_TEST_MAX_BYTES,
    dictationMaxBytes: DICTATION_TEST_MAX_BYTES,
    fileFolder: FILE_TEST_FOLDER,
  };
  return { app: createApp(container), stack, dictation };
}

/** A cookie header carrying an admin access token (aud "admin"). */
function adminCookie(stack: ReturnType<typeof buildAdminUserStack>): string {
  return `access_token=${stack.adminTokens.signAccess({ id: 1, email: "admin@example.com" })}`;
}

describe("POST /api/v1/admin/dictations (DICTATION-01, FR-74 … FR-76)", () => {
  it("returns 201 with the dictation view and the subtitle from Gemini", async () => {
    const { app, stack, dictation } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .field("name", "Bài 1")
      .attach("file", MP3, "bai-1.mp3");

    expect(res.status).toBe(201);
    expect((res.body as { data: Record<string, unknown> }).data).toMatchObject({
      name: "Bài 1",
      slug: "bai-1",
      fileUrl: "/file/dictation/bai-1.mp3",
      imageUrl: null,
      subtitle: SAMPLE_VTT,
    });
    expect(dictation.storage.stored.get("bai-1.mp3")).toEqual(MP3);
  });

  it("uses the file name without its extension when no name is sent", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .attach("file", MP3, "Lesson 1.mp3");

    expect(res.status).toBe(201);
    expect((res.body as { data: { name: string } }).data.name).toBe("Lesson 1");
  });

  it("returns 400 BAD_REQUEST when no file is sent", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .field("name", "No file");

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 400 BAD_REQUEST with the mp3 or mp4 message for another file type", async () => {
    const { app, stack, dictation } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .attach("file", MP3, "lesson.wav");

    expect(res.status).toBe(400);
    expect(errorOf(res)).toMatchObject({
      code: "BAD_REQUEST",
      message: "File must be an mp3 or mp4 file",
    });
    expect(dictation.dictations.all()).toHaveLength(0);
  });

  it("returns 413 FILE_TOO_LARGE for an mp3 over FILE_MAX_BYTES", async () => {
    const { app, stack, dictation } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .attach("file", Buffer.alloc(DICTATION_TEST_MAX_BYTES + 1), "big.mp3");

    expect(res.status).toBe(413);
    expect(errorOf(res).code).toBe("FILE_TOO_LARGE");
    expect(dictation.subtitles.calls).toBe(0);
  });

  it("returns 409 DICTATION_NAME_TAKEN when the name is already used", async () => {
    const { app, stack } = buildTestApp();
    const send = () =>
      request(app)
        .post("/api/v1/admin/dictations")
        .set("Cookie", adminCookie(stack))
        .attach("file", MP3, "same.mp3");

    expect((await send()).status).toBe(201);
    const second = await send();

    expect(second.status).toBe(409);
    expect(errorOf(second).code).toBe("DICTATION_NAME_TAKEN");
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/admin/dictations").attach("file", MP3, "x.mp3");

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });

  it("returns 502 SUBTITLE_FAILED when Gemini fails, and stores nothing", async () => {
    const { app, stack, dictation } = buildTestApp();
    dictation.subtitles.failWith = new AppError(
      502,
      "SUBTITLE_FAILED",
      "The subtitle could not be created",
    );

    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .attach("file", MP3, "fail.mp3");

    expect(res.status).toBe(502);
    expect(errorOf(res).code).toBe("SUBTITLE_FAILED");
    expect(dictation.storage.stored.size).toBe(0);
    expect(dictation.dictations.all()).toHaveLength(0);
  });

  it("returns 503 SERVICE_UNAVAILABLE when GEMINI_API_KEY is not set", async () => {
    const repository = new FakeDictationRepository();
    const storage = new FakeFileStorage();
    const service = new DictationService(
      repository,
      storage,
      new UnconfiguredSubtitleGenerator(),
      {
        maxBytes: DICTATION_TEST_MAX_BYTES,
      },
      new FakeYoutubeDownloader(),
    );
    const { app, stack } = buildTestApp(new AdminDictationController(service));

    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .attach("file", MP3, "nokey.mp3");

    expect(res.status).toBe(503);
    expect(errorOf(res).code).toBe("SERVICE_UNAVAILABLE");
    expect(repository.all()).toHaveLength(0);
    expect(storage.stored.size).toBe(0);
  });
});

describe("GET /api/v1/admin/dictations (DICTATION-02, FR-79, FR-80)", () => {
  async function createDictation(
    app: ReturnType<typeof buildTestApp>["app"],
    cookie: string,
    file: string,
  ) {
    return request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", cookie)
      .attach("file", MP3, file);
  }

  it("returns 200 with an empty array when there are no dictations", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .get("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack));

    expect(res.status).toBe(200);
    expect((res.body as { data: unknown[] }).data).toEqual([]);
  });

  it("returns 200 with every dictation, newest first", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    await createDictation(app, cookie, "first.mp3");
    await createDictation(app, cookie, "second.mp3");

    const res = await request(app).get("/api/v1/admin/dictations").set("Cookie", cookie);

    expect(res.status).toBe(200);
    const names = (res.body as { data: { name: string }[] }).data.map((d) => d.name);
    expect(names).toEqual(["second", "first"]);
  });

  it("returns 200 with one dictation by id", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const created = await createDictation(app, cookie, "one.mp3");
    const id = (created.body as { data: { id: number } }).data.id;

    const res = await request(app)
      .get("/api/v1/admin/dictations/" + String(id))
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect((res.body as { data: Record<string, unknown> }).data).toMatchObject({
      id,
      name: "one",
      subtitle: SAMPLE_VTT,
    });
  });

  it("returns 404 DICTATION_NOT_FOUND for an unknown id", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .get("/api/v1/admin/dictations/999")
      .set("Cookie", adminCookie(stack));

    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("DICTATION_NOT_FOUND");
  });

  it("returns 400 BAD_REQUEST for an id that is not a positive integer", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .get("/api/v1/admin/dictations/abc")
      .set("Cookie", adminCookie(stack));

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();

    const list = await request(app).get("/api/v1/admin/dictations");
    const one = await request(app).get("/api/v1/admin/dictations/1");

    expect(list.status).toBe(401);
    expect(one.status).toBe(401);
    expect(errorOf(list).code).toBe("UNAUTHORIZED");
  });
});

describe("PATCH /api/v1/admin/dictations/:id (DICTATION-03, FR-84)", () => {
  async function createOne(
    app: ReturnType<typeof buildTestApp>["app"],
    cookie: string,
    file: string,
  ) {
    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", cookie)
      .attach("file", MP3, file);
    return (res.body as { data: { id: number } }).data.id;
  }

  it("returns 200 with the changed name and subtitle", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await createOne(app, cookie, "old.mp3");

    const res = await request(app)
      .patch("/api/v1/admin/dictations/" + String(id))
      .set("Cookie", cookie)
      .send({ name: "  new name  ", subtitle: "Edited sentence." });

    expect(res.status).toBe(200);
    expect((res.body as { data: Record<string, unknown> }).data).toMatchObject({
      id,
      name: "new name",
      subtitle: "Edited sentence.",
    });
  });

  it("returns 400 BAD_REQUEST for an empty body or a blank name", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await createOne(app, cookie, "bad.mp3");

    const empty = await request(app)
      .patch("/api/v1/admin/dictations/" + String(id))
      .set("Cookie", cookie)
      .send({});
    const blank = await request(app)
      .patch("/api/v1/admin/dictations/" + String(id))
      .set("Cookie", cookie)
      .send({ name: "   " });

    expect(empty.status).toBe(400);
    expect(errorOf(empty).code).toBe("BAD_REQUEST");
    expect(blank.status).toBe(400);
  });

  it("returns 409 DICTATION_NAME_TAKEN when another dictation has the name", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    await createOne(app, cookie, "first.mp3");
    const second = await createOne(app, cookie, "second.mp3");

    const res = await request(app)
      .patch("/api/v1/admin/dictations/" + String(second))
      .set("Cookie", cookie)
      .send({ name: "first" });

    expect(res.status).toBe(409);
    expect(errorOf(res).code).toBe("DICTATION_NAME_TAKEN");
  });

  it("returns 404 DICTATION_NOT_FOUND for an unknown id", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .patch("/api/v1/admin/dictations/999")
      .set("Cookie", adminCookie(stack))
      .send({ subtitle: "x" });

    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("DICTATION_NOT_FOUND");
  });

  it("returns 400 BAD_REQUEST for an id that is not a positive integer", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .patch("/api/v1/admin/dictations/abc")
      .set("Cookie", adminCookie(stack))
      .send({ subtitle: "x" });

    expect(res.status).toBe(400);
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();

    const res = await request(app).patch("/api/v1/admin/dictations/1").send({ subtitle: "x" });

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });
});

describe("DELETE /api/v1/admin/dictations/:id (DICTATION-04, FR-87)", () => {
  async function createOne(
    app: ReturnType<typeof buildTestApp>["app"],
    cookie: string,
    file: string,
  ) {
    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", cookie)
      .attach("file", MP3, file);
    return (res.body as { data: { id: number } }).data.id;
  }

  it("returns 200 with the id, and the dictation is gone afterwards", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await createOne(app, cookie, "bye.mp3");

    const res = await request(app)
      .delete("/api/v1/admin/dictations/" + String(id))
      .set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect((res.body as { data: unknown }).data).toEqual({ id });

    const after = await request(app)
      .get("/api/v1/admin/dictations/" + String(id))
      .set("Cookie", cookie);
    expect(after.status).toBe(404);
    expect(errorOf(after).code).toBe("DICTATION_NOT_FOUND");
  });

  it("returns 404 DICTATION_NOT_FOUND for an unknown id", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .delete("/api/v1/admin/dictations/999")
      .set("Cookie", adminCookie(stack));
    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("DICTATION_NOT_FOUND");
  });

  it("returns 400 BAD_REQUEST for an id that is not a positive integer", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .delete("/api/v1/admin/dictations/abc")
      .set("Cookie", adminCookie(stack));
    expect(res.status).toBe(400);
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();
    const res = await request(app).delete("/api/v1/admin/dictations/1");
    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });
});

describe("POST /api/v1/admin/dictations with mp4 (UA-35, UA-61)", () => {
  it("returns 201 for an mp4 and stores it with the mp4 extension", async () => {
    const { app, stack, dictation } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/dictations")
      .set("Cookie", adminCookie(stack))
      .attach("file", Buffer.from("fake-mp4"), "clip.mp4");
    expect(res.status).toBe(201);
    expect((res.body as { data: { fileUrl: string } }).data.fileUrl).toBe(
      "/file/dictation/clip.mp4",
    );
    expect(dictation.storage.stored.has("clip.mp4")).toBe(true);
  });
});

describe("POST /api/v1/admin/dictations/from-youtube (DICTATION-05, FR-89)", () => {
  it("returns 201 with the dictation for a YouTube link", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/dictations/from-youtube")
      .set("Cookie", adminCookie(stack))
      .send({ url: "https://youtu.be/abc123" });
    expect(res.status).toBe(201);
    const data = (res.body as { data: { fileUrl: string; name: string } }).data;
    expect(data.name).toBe("Lesson from YouTube");
    expect(data.fileUrl).toBe("/file/dictation/lesson-from-youtube.mp3");
  });

  it("returns 400 BAD_REQUEST for a link on another host", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/dictations/from-youtube")
      .set("Cookie", adminCookie(stack))
      .send({ url: "https://example.com/video" });
    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/dictations/from-youtube")
      .send({ url: "https://youtu.be/abc123" });
    expect(res.status).toBe(401);
  });
});
