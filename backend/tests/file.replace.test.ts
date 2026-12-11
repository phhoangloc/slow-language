import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import { errorOf } from "./helpers/http.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";

function buildTestApp() {
  const stack = buildAdminUserStack();
  const fileStack = buildFileStack();
  const container: Container = {
    healthController: new HealthController(new HealthService(new FakeHealthRepository(true))),
    rootController: new RootController(),
    userController: stack.controller,
    authController: buildAuthStack().controller,
    adminUserController: stack.adminController,
    profileController: stack.profileController,
    requireUser: stack.requireUser,
    requireAdmin: stack.requireAdmin,
    adminFileController: fileStack.controller,
    adminDictationController: buildDictationStack().controller,
    publicDictationController: buildDictationStack().publicController,
    fileMaxBytes: FILE_TEST_MAX_BYTES,
    dictationMaxBytes: FILE_TEST_MAX_BYTES,
    fileFolder: FILE_TEST_FOLDER,
  };
  return { app: createApp(container), stack, fileStack };
}

function adminCookie(stack: ReturnType<typeof buildAdminUserStack>): string {
  return `access_token=${stack.adminTokens.signAccess({ id: 1, email: "admin@example.com" })}`;
}

/** Uploads a first file and returns its id, so each test starts from a stored file. */
async function uploadFirst(
  app: ReturnType<typeof buildTestApp>["app"],
  cookie: string,
  fileName: string,
  detail: string,
): Promise<number> {
  const res = await request(app)
    .post("/api/v1/admin/files")
    .set("Cookie", cookie)
    .field("name", "Bìa sách")
    .field("detail", detail)
    .attach("file", Buffer.from("first version"), fileName);
  expect(res.status).toBe(201);
  return (res.body as { data: { id: number } }).data.id;
}

describe("PUT /api/v1/admin/files/:id/content (FILE-03, FR-71)", () => {
  it("replaces the bytes and keeps the id, name and detail", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadFirst(app, cookie, "anh.png", "Ảnh bìa");

    const res = await request(app)
      .put(`/api/v1/admin/files/${String(id)}/content`)
      .set("Cookie", cookie)
      .attach("file", Buffer.from("second version, longer"), "moi.png");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      data: {
        id,
        name: "Bìa sách",
        slug: "bia-sach",
        detail: "Ảnh bìa",
        extension: "png",
        mimeType: "image/png",
        sizeBytes: "second version, longer".length,
        url: "/file/bia-sach.png",
      },
    });
    expect(fileStack.storage.stored.get("bia-sach.png")?.toString()).toBe("second version, longer");
  });

  it("changes the stored name and removes the old file when the extension changes", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadFirst(app, cookie, "anh.png", "");

    const res = await request(app)
      .put(`/api/v1/admin/files/${String(id)}/content`)
      .set("Cookie", cookie)
      .attach("file", Buffer.from("%PDF"), "tai-lieu.pdf");

    expect(res.status).toBe(200);
    expect((res.body as { data: { url: string } }).data.url).toBe("/file/bia-sach.pdf");
    expect(fileStack.storage.stored.has("bia-sach.png")).toBe(false);
    expect(fileStack.storage.stored.get("bia-sach.pdf")?.toString()).toBe("%PDF");
  });

  it("returns 404 FILE_NOT_FOUND for an unknown id", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .put("/api/v1/admin/files/999/content")
      .set("Cookie", adminCookie(stack))
      .attach("file", Buffer.from("x"), "x.txt");

    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("FILE_NOT_FOUND");
  });

  it("returns 400 when no file is sent", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadFirst(app, cookie, "anh.png", "");

    const res = await request(app)
      .put(`/api/v1/admin/files/${String(id)}/content`)
      .set("Cookie", cookie);

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 400 for a type that is not allowed", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadFirst(app, cookie, "anh.png", "");

    const res = await request(app)
      .put(`/api/v1/admin/files/${String(id)}/content`)
      .set("Cookie", cookie)
      .attach("file", Buffer.from("MZ"), "chay.exe");

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
    expect(fileStack.storage.stored.get("bia-sach.png")?.toString()).toBe("first version");
  });

  it("returns 413 FILE_TOO_LARGE above the limit", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadFirst(app, cookie, "anh.png", "");

    const res = await request(app)
      .put(`/api/v1/admin/files/${String(id)}/content`)
      .set("Cookie", cookie)
      .attach("file", Buffer.alloc(FILE_TEST_MAX_BYTES + 1), "lon.png");

    expect(res.status).toBe(413);
    expect(errorOf(res).code).toBe("FILE_TOO_LARGE");
  });

  it("returns 401 without an admin token", async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .put("/api/v1/admin/files/1/content")
      .attach("file", Buffer.from("x"), "x.txt");

    expect(res.status).toBe(401);
  });

  it("writes the previous bytes back when the row cannot be saved", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadFirst(app, cookie, "anh.png", "");
    fileStack.files.failUpdate = true;

    const res = await request(app)
      .put(`/api/v1/admin/files/${String(id)}/content`)
      .set("Cookie", cookie)
      .attach("file", Buffer.from("broken new bytes"), "moi.png");

    expect(res.status).toBe(500);
    expect(fileStack.storage.stored.get("bia-sach.png")?.toString()).toBe("first version");
    const detail = await request(app)
      .get(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie);
    expect((detail.body as { data: { sizeBytes: number } }).data.sizeBytes).toBe(
      "first version".length,
    );
  });
});
