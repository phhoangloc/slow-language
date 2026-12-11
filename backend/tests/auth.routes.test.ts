import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { ADMIN_EMAIL, ADMIN_PASSWORD, buildAuthStack, seedAdmin } from "./helpers/auth-fixtures.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";
import { errorOf } from "./helpers/http.js";
import { buildUserStack } from "./helpers/user-fixtures.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";

async function buildTestApp() {
  const auth = buildAuthStack();
  await seedAdmin(auth);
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
  return { app: createApp(container), auth };
}

/** Returns the cookie pair "name=value" for a cookie name from a Set-Cookie list. */
function cookieFrom(setCookie: string[] | undefined, name: string): string {
  const line = (setCookie ?? []).find((c) => c.startsWith(`${name}=`));
  return line ? (line.split(";")[0] ?? "") : "";
}

describe("POST /api/v1/auth/login", () => {
  it("returns 200 with two Set-Cookie headers and no token in the body", async () => {
    const { app } = await buildTestApp();

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { id: 1, email: ADMIN_EMAIL } });
    expect(JSON.stringify(res.body)).not.toMatch(/eyJ/);
    const cookies = res.headers["set-cookie"] as unknown as string[];
    expect(cookies).toHaveLength(2);
    expect(cookieFrom(cookies, "access_token")).toMatch(/^access_token=.+/);
    expect(cookieFrom(cookies, "refresh_token")).toMatch(/^refresh_token=.+/);
    for (const line of cookies) {
      expect(line).toMatch(/HttpOnly/);
      expect(line).toMatch(/SameSite=Lax/);
      expect(line).toMatch(/Path=\//);
    }
  });

  it("returns 401 INVALID_CREDENTIALS for a wrong password", async () => {
    const { app } = await buildTestApp();

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: ADMIN_EMAIL, password: "wrong-password" });

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_CREDENTIALS");
  });

  it("returns 401 with the same body for an unknown email", async () => {
    const { app } = await buildTestApp();
    const wrong = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: ADMIN_EMAIL, password: "wrong-password" });

    const unknown = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "nobody@example.com", password: "wrong-password" });

    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  it("returns 400 BAD_REQUEST when the password is missing", async () => {
    const { app } = await buildTestApp();

    const res = await request(app).post("/api/v1/auth/login").send({ email: ADMIN_EMAIL });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });
});

describe("POST /api/v1/auth/refresh", () => {
  it("returns 200 and sets a new access_token cookie for a valid refresh cookie", async () => {
    const { app } = await buildTestApp();
    const login = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    const refreshCookie = cookieFrom(
      login.headers["set-cookie"] as unknown as string[],
      "refresh_token",
    );

    const res = await request(app).post("/api/v1/auth/refresh").set("Cookie", refreshCookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { id: 1, email: ADMIN_EMAIL } });
    const cookies = res.headers["set-cookie"] as unknown as string[];
    expect(cookieFrom(cookies, "access_token")).toMatch(/^access_token=.+/);
    expect(cookieFrom(cookies, "refresh_token")).toBe("");
  });

  it("returns 401 INVALID_REFRESH_TOKEN without a cookie", async () => {
    const { app } = await buildTestApp();

    const res = await request(app).post("/api/v1/auth/refresh");

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_REFRESH_TOKEN");
  });

  it("returns 401 INVALID_REFRESH_TOKEN when an access token is sent as the refresh cookie", async () => {
    const { app } = await buildTestApp();
    const login = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    const accessCookie = cookieFrom(
      login.headers["set-cookie"] as unknown as string[],
      "access_token",
    );

    const res = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", accessCookie.replace("access_token=", "refresh_token="));

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_REFRESH_TOKEN");
  });
});
