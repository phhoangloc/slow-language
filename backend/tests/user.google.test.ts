import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";
import { errorOf } from "./helpers/http.js";
import { BcryptPasswordHasher } from "../src/services/password-hasher.js";

const GOOGLE_EMAIL = "lan@example.com";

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
    adminFileController: buildFileStack().controller,
    adminDictationController: buildDictationStack().controller,
    publicDictationController: buildDictationStack().publicController,
    fileMaxBytes: FILE_TEST_MAX_BYTES,
    dictationMaxBytes: FILE_TEST_MAX_BYTES,
    fileFolder: FILE_TEST_FOLDER,
    requireAdmin: stack.requireAdmin,
  };
  return { app: createApp(container), stack };
}

describe("POST /api/v1/users/google (FR-42, UA-10)", () => {
  it("returns 400 when idToken is missing", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/users/google").send({});

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 401 INVALID_GOOGLE_TOKEN for a token that does not verify", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/users/google").send({ idToken: "forged" });

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_GOOGLE_TOKEN");
  });

  it("returns 401 INVALID_GOOGLE_TOKEN when Google has not verified the email", async () => {
    const { app, stack } = buildTestApp();
    stack.googleVerifier.setIdentity("unverified", { email: GOOGLE_EMAIL, emailVerified: false });

    const res = await request(app).post("/api/v1/users/google").send({ idToken: "unverified" });

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_GOOGLE_TOKEN");
    expect(stack.users.all()).toHaveLength(0);
  });

  it("creates an inactive account with a generated username and sends the activation mail", async () => {
    const { app, stack } = buildTestApp();
    stack.googleVerifier.setIdentity("new-token", {
      email: "New.User@Example.com",
      emailVerified: true,
    });

    const res = await request(app).post("/api/v1/users/google").send({ idToken: "new-token" });

    expect(res.status).toBe(201);
    const data = (res.body as { data: { username: string; email: string; active: boolean } }).data;
    expect(data.email).toBe("new.user@example.com");
    expect(data.active).toBe(false);
    expect(data.username).toMatch(/^google[a-z0-9]{8}$/);
    expect(stack.mailer.sent).toHaveLength(1);
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("signs in an existing active account with user cookies and no password check", async () => {
    const { app, stack } = buildTestApp();
    const hash = await new BcryptPasswordHasher(4).hash("unused-password");
    await stack.users.create({
      username: "lanpham",
      email: GOOGLE_EMAIL,
      passwordHash: hash,
      active: true,
    });
    stack.googleVerifier.setIdentity("existing", { email: GOOGLE_EMAIL, emailVerified: true });

    const res = await request(app).post("/api/v1/users/google").send({ idToken: "existing" });

    expect(res.status).toBe(200);
    expect((res.body as { data: { email: string } }).data.email).toBe(GOOGLE_EMAIL);
    const cookies = res.headers["set-cookie"] as unknown as string[];
    expect(cookies.some((c) => c.startsWith("user_access_token="))).toBe(true);
    expect(cookies.some((c) => c.startsWith("user_refresh_token="))).toBe(true);
    expect(stack.users.all()).toHaveLength(1);
    expect(stack.mailer.sent).toHaveLength(0);
  });

  it("returns 403 ACCOUNT_NOT_ACTIVE for an existing inactive account, with no cookies", async () => {
    const { app, stack } = buildTestApp();
    const hash = await new BcryptPasswordHasher(4).hash("unused-password");
    await stack.users.create({
      username: "lanpham",
      email: GOOGLE_EMAIL,
      passwordHash: hash,
      active: false,
    });
    stack.googleVerifier.setIdentity("inactive", { email: GOOGLE_EMAIL, emailVerified: true });

    const res = await request(app).post("/api/v1/users/google").send({ idToken: "inactive" });

    expect(res.status).toBe(403);
    expect(errorOf(res).code).toBe("ACCOUNT_NOT_ACTIVE");
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("returns 403 ACCOUNT_BANNED for an existing banned account", async () => {
    const { app, stack } = buildTestApp();
    const hash = await new BcryptPasswordHasher(4).hash("unused-password");
    const user = await stack.users.create({
      username: "lanpham",
      email: GOOGLE_EMAIL,
      passwordHash: hash,
      active: true,
    });
    stack.users.setState(user.id, { isBanned: true });
    stack.googleVerifier.setIdentity("banned", { email: GOOGLE_EMAIL, emailVerified: true });

    const res = await request(app).post("/api/v1/users/google").send({ idToken: "banned" });

    expect(res.status).toBe(403);
    expect(errorOf(res).code).toBe("ACCOUNT_BANNED");
  });

  it("removes the new account and returns 503 when the activation mail fails", async () => {
    const { app, stack } = buildTestApp();
    stack.mailer.setFailing(true);
    stack.googleVerifier.setIdentity("mail-fails", {
      email: "fail@example.com",
      emailVerified: true,
    });

    const res = await request(app).post("/api/v1/users/google").send({ idToken: "mail-fails" });

    expect(res.status).toBe(503);
    expect(errorOf(res).code).toBe("SERVICE_UNAVAILABLE");
    expect(stack.users.all()).toHaveLength(0);
  });
});
