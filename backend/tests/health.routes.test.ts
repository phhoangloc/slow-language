import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import type { Container } from "../src/container.js";
import { HealthService } from "../src/services/health.service.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";
import { buildUserStack } from "./helpers/user-fixtures.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";

function buildTestApp(databaseUp: boolean) {
  const repository = new FakeHealthRepository(databaseUp);
  const auth = buildAuthStack();
  const container: Container = {
    healthController: new HealthController(new HealthService(repository)),
    rootController: new RootController(),
    userController: buildUserStack().controller,
    authController: auth.controller,
    adminUserController: buildAdminUserStack().adminController,
    profileController: buildAdminUserStack().profileController,
    requireUser: buildAdminUserStack().requireUser,
    adminFileController: buildFileStack().controller,
    adminDictationController: buildDictationStack().controller,
    publicDictationController: buildDictationStack().publicController,
    fileMaxBytes: FILE_TEST_MAX_BYTES,
    dictationMaxBytes: FILE_TEST_MAX_BYTES,
    fileFolder: FILE_TEST_FOLDER,
    requireAdmin: buildAdminUserStack().requireAdmin,
  };
  return createApp(container);
}

describe("GET /api/v1/health", () => {
  it("returns 200 with status ok and database up", async () => {
    const res = await request(buildTestApp(true)).get("/api/v1/health");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      data: { status: "ok", database: "up" },
    });
    expect(res.body).toHaveProperty("data.uptimeSeconds", expect.any(Number));
  });

  it("returns 503 with status error and database down when the database is unreachable", async () => {
    const res = await request(buildTestApp(false)).get("/api/v1/health");

    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({
      success: true,
      data: { status: "error", database: "down" },
    });
  });

  it("is not served without the /api/v1 prefix", async () => {
    const res = await request(buildTestApp(true)).get("/health");

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: { code: "NOT_FOUND" } });
  });
});
