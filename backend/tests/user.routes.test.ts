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

/** Reads the error part of the standard error envelope with a type, since supertest bodies are `any`. */
function errorOf(res: { body: unknown }): { code: string; details?: unknown } {
  return (res.body as { error: { code: string; details?: unknown } }).error;
}

function buildTestApp() {
  const stack = buildUserStack();
  const container: Container = {
    healthController: new HealthController(new HealthService(new FakeHealthRepository(true))),
    rootController: new RootController(),
    userController: stack.controller,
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
  return { app: createApp(container), stack };
}

const valid = {
  username: "lanpham",
  email: "Lan@Example.com",
  password: "correct horse",
};

function tokenFromLastMail(mailer: { sent: { link: string }[] }): string {
  const link = mailer.sent.at(-1)?.link ?? "";
  return new URL(link).searchParams.get("token") ?? "";
}

describe("POST /api/v1/users", () => {
  it("returns 201 with the inactive account, the email lowercased, and no password", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app).post("/api/v1/users").send(valid);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      success: true,
      data: { id: 1, username: "lanpham", email: "lan@example.com", active: false },
    });
    expect(JSON.stringify(res.body)).not.toContain("password");
    expect(stack.mailer.sent).toHaveLength(1);
  });

  it("returns 400 BAD_REQUEST with details for a username shorter than 6 characters", async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/users")
      .send({ ...valid, username: "short" });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
    expect(errorOf(res).details).toContainEqual(expect.objectContaining({ path: "username" }));
  });

  it("returns 400 BAD_REQUEST for a malformed email", async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/users")
      .send({ ...valid, email: "not-an-email" });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 400 BAD_REQUEST for a password shorter than 8 characters", async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/users")
      .send({ ...valid, password: "1234567" });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("returns 409 USERNAME_TAKEN for a second account with the same username", async () => {
    const { app } = buildTestApp();
    await request(app).post("/api/v1/users").send(valid);

    const res = await request(app)
      .post("/api/v1/users")
      .send({ ...valid, email: "other@example.com" });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      success: false,
      error: { code: "USERNAME_TAKEN", message: "Username is already in use" },
    });
  });

  it("returns 409 EMAIL_TAKEN for a second account with the same email", async () => {
    const { app } = buildTestApp();
    await request(app).post("/api/v1/users").send(valid);

    const res = await request(app)
      .post("/api/v1/users")
      .send({ ...valid, username: "otheruser" });

    expect(res.status).toBe(409);
    expect(errorOf(res).code).toBe("EMAIL_TAKEN");
  });

  it("returns 503 SERVICE_UNAVAILABLE when the mail fails, and creates no account", async () => {
    const { app, stack } = buildTestApp();
    stack.mailer.setFailing(true);

    const res = await request(app).post("/api/v1/users").send(valid);

    expect(res.status).toBe(503);
    expect(errorOf(res).code).toBe("SERVICE_UNAVAILABLE");
    expect(stack.users.all()).toHaveLength(0);
  });

  it("returns 400 BAD_REQUEST for a malformed JSON body", async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/users")
      .set("Content-Type", "application/json")
      .send("{ bad json");

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });
});

describe("POST /api/v1/users/activate", () => {
  it("returns 200 with active true for the token from the email", async () => {
    const { app, stack } = buildTestApp();
    await request(app).post("/api/v1/users").send(valid);

    const res = await request(app)
      .post("/api/v1/users/activate")
      .send({ token: tokenFromLastMail(stack.mailer) });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { id: 1, active: true } });
  });

  it("returns 400 INVALID_ACTIVATION_TOKEN for a bad token", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/users/activate").send({ token: "garbage" });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("INVALID_ACTIVATION_TOKEN");
  });

  it("returns 400 BAD_REQUEST when the token field is missing", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/users/activate").send({});

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });
});
