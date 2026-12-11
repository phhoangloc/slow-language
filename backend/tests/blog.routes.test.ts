import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { AdminBlogController } from "../src/controllers/admin-blog.controller.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import { BLOG_TEST_IMAGE_MAX_BYTES, buildBlogStack, PNG_BYTES } from "./helpers/blog-fixtures.js";
import { buildDictationStack, DICTATION_TEST_MAX_BYTES } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER } from "./helpers/file-fixtures.js";
import { errorOf } from "./helpers/http.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";

function buildTestApp() {
  const stack = buildAdminUserStack();
  const dictation = buildDictationStack();
  const blog = buildBlogStack();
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
    adminBlogController: new AdminBlogController(blog.service),
    blogImageMaxBytes: BLOG_TEST_IMAGE_MAX_BYTES,
  };
  return { app: createApp(container), stack, dictation, blog };
}

/** The `data` part of a success envelope, typed for the assertions. */
function dataOf(res: { body: unknown }): Record<string, unknown> {
  return (res.body as { data: Record<string, unknown> }).data;
}

/** A cookie header carrying an admin access token (aud "admin"). */
function adminCookie(stack: ReturnType<typeof buildAdminUserStack>): string {
  return `access_token=${stack.adminTokens.signAccess({ id: 1, email: "admin@example.com" })}`;
}

describe("POST /api/v1/admin/blogs (BLOG-01, FR-100)", () => {
  it("returns 201 with the post", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/blogs")
      .set("Cookie", adminCookie(stack))
      .send({ name: "Hello World", detail: "<h1>Hi</h1>", category: "news" });
    expect(res.status).toBe(201);
    expect(dataOf(res).slug).toBe("hello-world");
    expect(dataOf(res).category).toBe("news");
    expect(dataOf(res).keyword).toBeNull();
  });

  it("returns 400 when the name or the body is blank", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/blogs")
      .set("Cookie", adminCookie(stack))
      .send({ name: "   ", detail: "" });
    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 409 BLOG_NAME_TAKEN for a name already used", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    await request(app)
      .post("/api/v1/admin/blogs")
      .set("Cookie", cookie)
      .send({ name: "Dup", detail: "a" });
    const res = await request(app)
      .post("/api/v1/admin/blogs")
      .set("Cookie", cookie)
      .send({ name: "Dup", detail: "b" });
    expect(res.status).toBe(409);
    expect(errorOf(res).code).toBe("BLOG_NAME_TAKEN");
  });

  it("returns 404 DICTATION_NOT_FOUND for an unknown dictation", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/blogs")
      .set("Cookie", adminCookie(stack))
      .send({ name: "Linked", detail: "a", dictationId: 42 });
    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("DICTATION_NOT_FOUND");
  });

  it("returns 401 without an admin token", async () => {
    const { app } = buildTestApp();
    const res = await request(app).post("/api/v1/admin/blogs").send({ name: "x", detail: "y" });
    expect(res.status).toBe(401);
  });
});

describe("POST /api/v1/admin/blogs/images (FR-101, UA-75)", () => {
  it("returns 201 with the URL of the stored image", async () => {
    const { app, stack, blog } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/blogs/images")
      .set("Cookie", adminCookie(stack))
      .attach("file", PNG_BYTES, { filename: "cover.png", contentType: "image/png" });
    expect(res.status).toBe(201);
    expect(dataOf(res).url).toMatch(/^\/file\/blog\/.+\.png$/);
    expect(blog.images.stored.size).toBe(1);
  });

  it("returns 400 for a file that is not an image", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/blogs/images")
      .set("Cookie", adminCookie(stack))
      .attach("file", Buffer.from("not an image"), {
        filename: "note.txt",
        contentType: "text/plain",
      });
    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 413 FILE_TOO_LARGE above BLOG_IMAGE_MAX_BYTES", async () => {
    const { app, stack } = buildTestApp();
    const big = Buffer.concat([PNG_BYTES, Buffer.alloc(BLOG_TEST_IMAGE_MAX_BYTES)]);
    const res = await request(app)
      .post("/api/v1/admin/blogs/images")
      .set("Cookie", adminCookie(stack))
      .attach("file", big, { filename: "big.png", contentType: "image/png" });
    expect(res.status).toBe(413);
    expect(errorOf(res).code).toBe("FILE_TOO_LARGE");
  });

  it("returns 400 when the file field is missing", async () => {
    const { app, stack } = buildTestApp();
    const res = await request(app)
      .post("/api/v1/admin/blogs/images")
      .set("Cookie", adminCookie(stack))
      .field("other", "x");
    expect(res.status).toBe(400);
  });
});

describe("admin blog list, detail, update and delete (BLOG-02 … BLOG-04, FR-104 … FR-107)", () => {
  async function createPost(
    app: ReturnType<typeof buildTestApp>["app"],
    cookie: string,
    name: string,
  ) {
    const res = await request(app)
      .post("/api/v1/admin/blogs")
      .set("Cookie", cookie)
      .send({ name, detail: "<p>body</p>" });
    return dataOf(res);
  }

  it("GET /admin/blogs returns 200 with the posts, and 401 without a token", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    await createPost(app, cookie, "Listed");
    const res = await request(app).get("/api/v1/admin/blogs").set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect((res.body as { data: unknown[] }).data).toHaveLength(1);
    const anon = await request(app).get("/api/v1/admin/blogs");
    expect(anon.status).toBe(401);
  });

  it("GET /admin/blogs/:id returns 200, and 404 BLOG_NOT_FOUND for an unknown id", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const post = await createPost(app, cookie, "Detail");
    const ok = await request(app)
      .get(`/api/v1/admin/blogs/${String(post.id)}`)
      .set("Cookie", cookie);
    expect(ok.status).toBe(200);
    const missing = await request(app).get("/api/v1/admin/blogs/999").set("Cookie", cookie);
    expect(missing.status).toBe(404);
    expect(errorOf(missing).code).toBe("BLOG_NOT_FOUND");
    const notANumber = await request(app).get("/api/v1/admin/blogs/abc").set("Cookie", cookie);
    expect(notANumber.status).toBe(404);
  });

  it("PATCH /admin/blogs/:id returns 200 with the change and the same slug", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const post = await createPost(app, cookie, "Before");
    const res = await request(app)
      .patch(`/api/v1/admin/blogs/${String(post.id)}`)
      .set("Cookie", cookie)
      .send({ name: "After", detail: "<p>new</p>", keyword: "english" });
    expect(res.status).toBe(200);
    expect(dataOf(res).name).toBe("After");
    expect(dataOf(res).slug).toBe("before");
    expect(dataOf(res).keyword).toBe("english");
  });

  it("PATCH refuses a blank name with 400 and an unknown id with 404", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const post = await createPost(app, cookie, "Keep");
    const blank = await request(app)
      .patch(`/api/v1/admin/blogs/${String(post.id)}`)
      .set("Cookie", cookie)
      .send({ name: "  ", detail: "x" });
    expect(blank.status).toBe(400);
    const unknown = await request(app)
      .patch("/api/v1/admin/blogs/999")
      .set("Cookie", cookie)
      .send({ name: "x", detail: "y" });
    expect(unknown.status).toBe(404);
    expect(errorOf(unknown).code).toBe("BLOG_NOT_FOUND");
  });

  it("DELETE /admin/blogs/:id returns 200 and the post is gone afterwards", async () => {
    const { app, stack } = buildTestApp();
    const cookie = adminCookie(stack);
    const post = await createPost(app, cookie, "Remove");
    const res = await request(app)
      .delete(`/api/v1/admin/blogs/${String(post.id)}`)
      .set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect(dataOf(res).id).toBe(post.id);
    const after = await request(app)
      .get(`/api/v1/admin/blogs/${String(post.id)}`)
      .set("Cookie", cookie);
    expect(after.status).toBe(404);
    const again = await request(app)
      .delete(`/api/v1/admin/blogs/${String(post.id)}`)
      .set("Cookie", cookie);
    expect(again.status).toBe(404);
  });
});
