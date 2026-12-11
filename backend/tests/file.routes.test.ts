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

/** A cookie header carrying an admin access token (aud "admin"). */
function adminCookie(stack: ReturnType<typeof buildAdminUserStack>): string {
  return `access_token=${stack.adminTokens.signAccess({ id: 1, email: "admin@example.com" })}`;
}

const PNG_BYTES = Buffer.from("fake-png-bytes");

describe("POST /api/v1/admin/files (FILE-01, FR-57)", () => {
  it("returns 201 with the file view and writes the file under its slug", async () => {
    const { app, stack, fileStack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .field("name", "Hình ảnh bìa")
      .field("detail", "Ảnh dùng cho trang chủ")
      .attach("file", PNG_BYTES, "anh.png");

    expect(res.status).toBe(201);
    const data = (res.body as { data: Record<string, unknown> }).data;
    expect(data).toMatchObject({
      name: "Hình ảnh bìa",
      slug: "hinh-anh-bia",
      extension: "png",
      mimeType: "image/png",
      sizeBytes: PNG_BYTES.length,
      detail: "Ảnh dùng cho trang chủ",
      url: "/file/hinh-anh-bia.png",
      isImage: true,
    });
    expect(fileStack.storage.stored.get("hinh-anh-bia.png")?.toString()).toBe("fake-png-bytes");
  });

  it("uses the file name without extension as the default name", async () => {
    const { app, stack, fileStack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .attach("file", Buffer.from("%PDF"), "Bao cao 2026.pdf");

    expect(res.status).toBe(201);
    const data = (res.body as { data: Record<string, unknown> }).data;
    expect(data).toMatchObject({
      name: "Bao cao 2026",
      slug: "bao-cao-2026",
      isImage: false,
      detail: null,
    });
    expect(fileStack.storage.stored.has("bao-cao-2026.pdf")).toBe(true);
  });

  it("returns 400 BAD_REQUEST when no file is sent", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .field("name", "Không có file");

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("accepts an mp3 audio file under the size limit (UA-22)", async () => {
    const { app, stack, fileStack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .field("name", "Bai hat")
      .attach("file", Buffer.from("ID3-fake-mp3"), "bai-hat.mp3");

    expect(res.status).toBe(201);
    expect((res.body as { data: Record<string, unknown> }).data).toMatchObject({
      extension: "mp3",
      mimeType: "audio/mpeg",
      url: "/file/bai-hat.mp3",
      isImage: false,
    });
    expect(fileStack.storage.stored.get("bai-hat.mp3")?.toString()).toBe("ID3-fake-mp3");
  });

  it("returns 400 and writes nothing for a file type that is not allowed", async () => {
    const { app, stack, fileStack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .attach("file", Buffer.from("<svg/>"), "logo.svg");

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
    expect((res.body as { error: { message: string } }).error.message).toBe(
      "File type is not allowed",
    );
    expect(fileStack.storage.stored.size).toBe(0);
  });

  it("returns 413 FILE_TOO_LARGE and writes nothing for a file over the limit", async () => {
    const { app, stack, fileStack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .attach("file", Buffer.alloc(FILE_TEST_MAX_BYTES + 1), "lon.zip");

    expect(res.status).toBe(413);
    expect(errorOf(res).code).toBe("FILE_TOO_LARGE");
    expect(fileStack.storage.stored.size).toBe(0);
  });

  it("returns 409 FILE_NAME_TAKEN when another file has the same slug", async () => {
    const { app, stack, fileStack } = buildTestApp();
    await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .field("name", "Logo")
      .attach("file", PNG_BYTES, "a.png");

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .field("name", "logo")
      .attach("file", PNG_BYTES, "b.jpg");

    expect(res.status).toBe(409);
    expect(errorOf(res).code).toBe("FILE_NAME_TAKEN");
    expect(fileStack.storage.stored.has("logo.jpg")).toBe(false);
  });

  it("removes the stored bytes when the row cannot be saved", async () => {
    const { app, stack, fileStack } = buildTestApp();
    fileStack.files.failCreate = true;

    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", adminCookie(stack))
      .attach("file", PNG_BYTES, "loi.png");

    expect(res.status).toBe(500);
    expect(fileStack.storage.stored.size).toBe(0);
    expect(fileStack.files.all()).toHaveLength(0);
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/admin/files").attach("file", PNG_BYTES, "a.png");

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });
});

describe("GET /api/v1/admin/files and GET /api/v1/admin/files/:id (FILE-02, FILE-03)", () => {
  async function uploadOne(
    app: ReturnType<typeof buildTestApp>["app"],
    cookie: string,
    name: string,
  ) {
    return request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", cookie)
      .field("name", name)
      .attach("file", PNG_BYTES, `${name}.png`);
  }

  it("lists every file, newest first", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    await uploadOne(app, cookie, "Cu");
    await uploadOne(app, cookie, "Moi");

    const res = await request(app).get("/api/v1/admin/files").set("Cookie", cookie);

    expect(res.status).toBe(200);
    const names = (res.body as { data: { name: string }[] }).data.map((f) => f.name);
    expect(names).toEqual(["Moi", "Cu"]);
  });

  it("returns an empty list when there are no files", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app).get("/api/v1/admin/files").set("Cookie", adminCookie(stack));

    expect(res.status).toBe(200);
    expect((res.body as { data: unknown[] }).data).toEqual([]);
  });

  it("returns one file by id", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const created = await uploadOne(app, cookie, "Chi tiet");
    const id = (created.body as { data: { id: number } }).data.id;

    const res = await request(app)
      .get(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect((res.body as { data: { slug: string; url: string } }).data).toMatchObject({
      slug: "chi-tiet",
      url: "/file/chi-tiet.png",
    });
  });

  it("returns 404 FILE_NOT_FOUND for an unknown id", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app).get("/api/v1/admin/files/999").set("Cookie", adminCookie(stack));

    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("FILE_NOT_FOUND");
  });

  it("returns 400 BAD_REQUEST for an id that is not a number", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app).get("/api/v1/admin/files/abc").set("Cookie", adminCookie(stack));

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();

    const list = await request(app).get("/api/v1/admin/files");
    const one = await request(app).get("/api/v1/admin/files/1");

    expect(list.status).toBe(401);
    expect(one.status).toBe(401);
  });
});

describe("PATCH and DELETE /api/v1/admin/files/:id (FILE-03, FILE-04, FR-60, FR-61)", () => {
  async function uploadOne(
    app: ReturnType<typeof buildTestApp>["app"],
    cookie: string,
    name: string,
  ) {
    const res = await request(app)
      .post("/api/v1/admin/files")
      .set("Cookie", cookie)
      .field("name", name)
      .attach("file", PNG_BYTES, `${name}.png`);
    return (res.body as { data: { id: number } }).data.id;
  }

  it("renames the file: the new slug, URL and stored file follow the name", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadOne(app, cookie, "Ban nhap");

    const res = await request(app)
      .patch(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie)
      .send({ name: "Ban chinh thuc" });

    expect(res.status).toBe(200);
    expect((res.body as { data: Record<string, unknown> }).data).toMatchObject({
      name: "Ban chinh thuc",
      slug: "ban-chinh-thuc",
      url: "/file/ban-chinh-thuc.png",
    });
    expect(fileStack.storage.stored.has("ban-nhap.png")).toBe(false);
    expect(fileStack.storage.stored.has("ban-chinh-thuc.png")).toBe(true);
  });

  it("changes only the detail when no name is sent", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadOne(app, cookie, "Giu nguyen");

    const res = await request(app)
      .patch(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie)
      .send({ detail: "Mo ta moi" });

    expect(res.status).toBe(200);
    expect((res.body as { data: Record<string, unknown> }).data).toMatchObject({
      slug: "giu-nguyen",
      detail: "Mo ta moi",
    });
    expect(fileStack.storage.stored.has("giu-nguyen.png")).toBe(true);
  });

  it("returns 409 FILE_NAME_TAKEN when another file has the new slug, and changes nothing", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    await uploadOne(app, cookie, "Dang dung");
    const id = await uploadOne(app, cookie, "Khac");

    const res = await request(app)
      .patch(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie)
      .send({ name: "dang dung" });

    expect(res.status).toBe(409);
    expect(errorOf(res).code).toBe("FILE_NAME_TAKEN");
    expect(fileStack.storage.stored.has("khac.png")).toBe(true);
  });

  it("puts the stored file back under its old name when the row cannot be updated", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadOne(app, cookie, "Cu ten");
    fileStack.files.failUpdate = true;

    const res = await request(app)
      .patch(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie)
      .send({ name: "Ten moi" });

    expect(res.status).toBe(500);
    expect(fileStack.storage.stored.has("cu-ten.png")).toBe(true);
    expect(fileStack.storage.stored.has("ten-moi.png")).toBe(false);
  });

  it("returns 400 BAD_REQUEST for an empty body or an empty name", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadOne(app, cookie, "Rong");

    const empty = await request(app)
      .patch(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie)
      .send({});
    const blank = await request(app)
      .patch(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie)
      .send({ name: "   " });

    expect(empty.status).toBe(400);
    expect(blank.status).toBe(400);
  });

  it("returns 404 FILE_NOT_FOUND when editing an unknown id", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .patch("/api/v1/admin/files/999")
      .set("Cookie", adminCookie(stack))
      .send({ name: "Khong co" });

    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("FILE_NOT_FOUND");
  });

  it("deletes the row and the stored file", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadOne(app, cookie, "Xoa");

    const res = await request(app)
      .delete(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect((res.body as { data: { id: number } }).data).toEqual({ id });
    expect(fileStack.files.all()).toHaveLength(0);
    expect(fileStack.storage.stored.has("xoa.png")).toBe(false);
  });

  it("still deletes the row when the stored file is already missing", async () => {
    const { app, stack, fileStack } = buildTestApp();
    const cookie = adminCookie(stack);
    const id = await uploadOne(app, cookie, "Mat file");
    fileStack.storage.stored.delete("mat-file.png");

    const res = await request(app)
      .delete(`/api/v1/admin/files/${String(id)}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(fileStack.files.all()).toHaveLength(0);
  });

  it("returns 404 FILE_NOT_FOUND when deleting an unknown id", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .delete("/api/v1/admin/files/999")
      .set("Cookie", adminCookie(stack));

    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("FILE_NOT_FOUND");
  });

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();

    const patch = await request(app).patch("/api/v1/admin/files/1").send({ name: "x" });
    const del = await request(app).delete("/api/v1/admin/files/1");

    expect(patch.status).toBe(401);
    expect(del.status).toBe(401);
  });
});
