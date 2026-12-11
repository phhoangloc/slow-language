import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";
import { buildUserStack } from "./helpers/user-fixtures.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";

function buildTestApp() {
  const container: Container = {
    healthController: new HealthController(new HealthService(new FakeHealthRepository(true))),
    rootController: new RootController(),
    userController: buildUserStack().controller,
    authController: buildAuthStack().controller,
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

/** Returns the Set-Cookie headers as an array, so each cookie can be checked on its own. */
function setCookies(res: { headers: Record<string, unknown> }): string[] {
  const value = res.headers["set-cookie"];
  return Array.isArray(value) ? value.map(String) : [];
}

describe("POST /api/v1/users/logout (FR-67, UA-27)", () => {
  it("returns 200 and expires both user cookies", async () => {
    const res = await request(buildTestApp()).post("/api/v1/users/logout");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { loggedOut: true } });

    const cookies = setCookies(res);
    const access = cookies.find((c) => c.startsWith("user_access_token="));
    const refresh = cookies.find((c) => c.startsWith("user_refresh_token="));
    expect(access).toBeDefined();
    expect(refresh).toBeDefined();
    expect(access).toContain("Expires=Thu, 01 Jan 1970");
    expect(refresh).toContain("Expires=Thu, 01 Jan 1970");
    expect(access).toContain("Path=/");
    expect(access).toContain("HttpOnly");
  });

  it("still returns 200 when the browser sends no cookie", async () => {
    const res = await request(buildTestApp()).post("/api/v1/users/logout");

    expect(res.status).toBe(200);
    expect((res.body as { success: boolean }).success).toBe(true);
  });

  it("does not touch the admin cookies", async () => {
    const res = await request(buildTestApp())
      .post("/api/v1/users/logout")
      .set("Cookie", "access_token=admin-token");

    expect(res.status).toBe(200);
    expect(setCookies(res).some((c) => c.startsWith("access_token="))).toBe(false);
  });
});
