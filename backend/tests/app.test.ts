import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import type { Container } from "../src/container.js";
import { AppError } from "../src/errors/app-error.js";
import { errorMiddleware } from "../src/middlewares/error.middleware.js";
import { HealthService } from "../src/services/health.service.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";
import { buildUserStack } from "./helpers/user-fixtures.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";

function buildTestApp() {
  const auth = buildAuthStack();
  const container: Container = {
    healthController: new HealthController(new HealthService(new FakeHealthRepository(true))),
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

describe("GET /", () => {
  it("returns API information with name, version and apiBase", async () => {
    const res = await request(buildTestApp()).get("/");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      data: { name: "backend", apiBase: "/api/v1" },
    });
    expect(res.body).toHaveProperty("data.version", expect.any(String));
  });
});

describe("CORS for the CMS origin", () => {
  it("allows the CMS origin and credentials", async () => {
    const res = await request(buildTestApp())
      .get("/api/v1/health")
      .set("Origin", "http://localhost:3001");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3001");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("does not allow an origin that is not listed", async () => {
    const res = await request(buildTestApp())
      .get("/api/v1/health")
      .set("Origin", "https://evil.example");

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});

describe("unknown routes", () => {
  it("returns 404 NOT_FOUND in the error envelope as JSON", async () => {
    const res = await request(buildTestApp()).get("/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body).toMatchObject({
      success: false,
      error: { code: "NOT_FOUND" },
    });
  });
});

describe("malformed JSON", () => {
  it("returns 400 BAD_REQUEST when the body is not valid JSON", async () => {
    const res = await request(buildTestApp())
      .post("/api/v1/health")
      .set("Content-Type", "application/json")
      .send('{"broken":');

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({
      success: false,
      error: { code: "BAD_REQUEST" },
    });
  });
});

describe("error middleware", () => {
  function appThrowing(error: unknown) {
    const app = express();
    app.get("/boom", () => {
      throw error;
    });
    app.use(errorMiddleware);
    return app;
  }

  it("maps AppError to its status, code and message", async () => {
    const app = appThrowing(new AppError(422, "UNPROCESSABLE", "Cannot process this"));

    const res = await request(app).get("/boom");

    expect(res.status).toBe(422);
    expect(res.body).toEqual({
      success: false,
      error: { code: "UNPROCESSABLE", message: "Cannot process this" },
    });
  });

  it("maps an unexpected error to 500 INTERNAL_ERROR", async () => {
    const app = appThrowing(new Error("secret internal detail"));

    const res = await request(app).get("/boom");

    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({
      success: false,
      error: { code: "INTERNAL_ERROR" },
    });
  });
});
