import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import { buildFileStack, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";

describe("GET /file/<name> (FR-62, UA-20)", () => {
  let folder: string;

  beforeEach(async () => {
    folder = await mkdtemp(path.join(tmpdir(), "file-static-"));
    await writeFile(path.join(folder, "hinh-anh.png"), Buffer.from("png-bytes"));
    await writeFile(path.join(folder, ".secret"), Buffer.from("hidden"));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  function buildTestApp() {
    const stack = buildAdminUserStack();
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
      adminDictationController: buildDictationStack().controller,
      publicDictationController: buildDictationStack().publicController,
      fileMaxBytes: FILE_TEST_MAX_BYTES,
      dictationMaxBytes: FILE_TEST_MAX_BYTES,
      fileFolder: folder,
    };
    return createApp(container);
  }

  it("returns the stored bytes with the MIME type, without a token", async () => {
    const app = buildTestApp();

    const res = await request(app)
      .get("/file/hinh-anh.png")
      .buffer(true)
      .parse((response, callback) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("end", () => {
          callback(null, Buffer.concat(chunks));
        });
      });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/^image\/png/);
    expect((res.body as Buffer).toString()).toBe("png-bytes");
  });

  it("sends X-Content-Type-Options: nosniff", async () => {
    const app = buildTestApp();

    const res = await request(app).get("/file/hinh-anh.png");

    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("allows other origins to show the file (Cross-Origin-Resource-Policy: cross-origin)", async () => {
    const app = buildTestApp();

    const res = await request(app).get("/file/hinh-anh.png");
    expect(res.headers["cross-origin-resource-policy"]).toBe("cross-origin");
  });

  it("returns 404 for a name that is not stored", async () => {
    const app = buildTestApp();

    const res = await request(app).get("/file/khong-co.png");

    expect(res.status).toBe(404);
  });

  it("does not serve dot files", async () => {
    const app = buildTestApp();

    const res = await request(app).get("/file/.secret");

    expect(res.status).toBe(404);
  });
});
