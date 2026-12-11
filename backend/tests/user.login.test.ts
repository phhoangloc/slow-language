import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { AppError } from "../src/errors/app-error.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { BcryptPasswordHasher } from "../src/services/password-hasher.js";
import { HealthService } from "../src/services/health.service.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import { errorOf } from "./helpers/http.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";
import { buildUserStack } from "./helpers/user-fixtures.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";

const PASSWORD = "correct horse";
const EMAIL = "lan@example.com";

/** Creates an account with a bcrypt hash and sets its state (active and banned flags). */
async function seedUser(
  stack: ReturnType<typeof buildUserStack>,
  state: { active: boolean; isBanned?: boolean },
) {
  const passwordHash = await new BcryptPasswordHasher(4).hash(PASSWORD);
  const user = await stack.users.create({ username: "lanpham", email: EMAIL, passwordHash });
  stack.users.setState(user.id, { active: state.active, isBanned: state.isBanned ?? false });
  return user;
}

async function expectAppError(promise: Promise<unknown>, status: number, code: string) {
  const err = await promise.then(
    () => {
      throw new Error("expected an error");
    },
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(AppError);
  expect(err).toMatchObject({ statusCode: status, code });
}

describe("UserService.login (FR-39)", () => {
  it("returns the user and two tokens for an active account with the right password", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true });

    const result = await stack.service.login(EMAIL, PASSWORD);

    expect(result.user).toEqual({ id: 1, username: "lanpham", email: EMAIL });
    expect(stack.userTokens.verifyAccess(result.accessToken)).toEqual({ id: 1, email: EMAIL });
    expect(stack.userTokens.verifyRefresh(result.refreshToken)).toEqual({ id: 1, email: EMAIL });
  });

  it("returns INVALID_CREDENTIALS for a wrong password and for an unknown email, with the same message", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true });

    const wrong = await stack.service.login(EMAIL, "wrong-password").catch((e: unknown) => e);
    const unknown = await stack.service.login("nobody@example.com", "x").catch((e: unknown) => e);

    expect(wrong).toMatchObject({ statusCode: 401, code: "INVALID_CREDENTIALS" });
    expect(unknown).toMatchObject({ statusCode: 401, code: "INVALID_CREDENTIALS" });
    expect((unknown as AppError).message).toBe((wrong as AppError).message);
  });

  it("returns ACCOUNT_NOT_ACTIVE for an inactive account with the right password", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: false });

    await expectAppError(stack.service.login(EMAIL, PASSWORD), 403, "ACCOUNT_NOT_ACTIVE");
  });

  it("returns ACCOUNT_BANNED for a banned account with the right password", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true, isBanned: true });

    await expectAppError(stack.service.login(EMAIL, PASSWORD), 403, "ACCOUNT_BANNED");
  });

  it("does not reveal the state when the password is wrong (state is checked after the password)", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true, isBanned: true });

    await expectAppError(stack.service.login(EMAIL, "wrong-password"), 401, "INVALID_CREDENTIALS");
  });
});

describe("UserService.refresh (FR-40)", () => {
  it("returns a new access token while the account may log in", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true });
    const { refreshToken } = await stack.service.login(EMAIL, PASSWORD);

    const result = await stack.service.refresh(refreshToken);

    expect(result.user).toEqual({ id: 1, username: "lanpham", email: EMAIL });
    expect(stack.userTokens.verifyAccess(result.accessToken)).toEqual({ id: 1, email: EMAIL });
  });

  it("refuses a missing token and an access token used as the refresh token", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true });
    const { accessToken } = await stack.service.login(EMAIL, PASSWORD);

    await expectAppError(stack.service.refresh(undefined), 401, "INVALID_REFRESH_TOKEN");
    await expectAppError(stack.service.refresh(accessToken), 401, "INVALID_REFRESH_TOKEN");
  });

  it("refuses a refresh once the account is banned", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true });
    const { refreshToken } = await stack.service.login(EMAIL, PASSWORD);
    stack.users.setState(1, { isBanned: true });

    await expectAppError(stack.service.refresh(refreshToken), 403, "ACCOUNT_BANNED");
  });

  it("refuses a token from the admin audience, even with the same secret", async () => {
    const stack = buildUserStack();
    await seedUser(stack, { active: true });
    const adminTokens = buildAuthStack().tokens;

    await expectAppError(
      stack.service.refresh(adminTokens.signRefresh({ id: 1, email: EMAIL })),
      401,
      "INVALID_REFRESH_TOKEN",
    );
  });
});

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

describe("POST /api/v1/users/login", () => {
  it("returns 200 with two user cookies, httpOnly and SameSite=Lax, and no token in the body", async () => {
    const { app, stack } = buildTestApp();
    await seedUser(stack, { active: true });

    const res = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { id: 1, username: "lanpham", email: EMAIL } });
    expect(JSON.stringify(res.body)).not.toMatch(/eyJ/);
    const cookies = res.headers["set-cookie"] as unknown as string[];
    expect(cookies).toHaveLength(2);
    expect(cookies.some((c) => /^user_access_token=.+/.test(c))).toBe(true);
    expect(cookies.some((c) => /^user_refresh_token=.+/.test(c))).toBe(true);
    for (const line of cookies) {
      expect(line).toMatch(/HttpOnly/);
      expect(line).toMatch(/SameSite=Lax/);
      expect(line).toMatch(/Path=\//);
    }
  });

  it("returns 401 INVALID_CREDENTIALS for an unknown email", async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: PASSWORD });

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_CREDENTIALS");
  });

  it("returns 403 ACCOUNT_NOT_ACTIVE for an inactive account", async () => {
    const { app, stack } = buildTestApp();
    await seedUser(stack, { active: false });

    const res = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: PASSWORD });

    expect(res.status).toBe(403);
    expect(errorOf(res).code).toBe("ACCOUNT_NOT_ACTIVE");
  });

  it("returns 403 ACCOUNT_BANNED for a banned account", async () => {
    const { app, stack } = buildTestApp();
    await seedUser(stack, { active: true, isBanned: true });

    const res = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: PASSWORD });

    expect(res.status).toBe(403);
    expect(errorOf(res).code).toBe("ACCOUNT_BANNED");
  });

  it("returns 400 BAD_REQUEST when the password is missing", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/users/login").send({ email: EMAIL });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });
});

describe("POST /api/v1/users/refresh", () => {
  it("returns 200 and a new user_access_token cookie for a valid refresh cookie", async () => {
    const { app, stack } = buildTestApp();
    await seedUser(stack, { active: true });
    const login = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: PASSWORD });
    const cookies = login.headers["set-cookie"] as unknown as string[];
    const refresh = cookies.find((c) => c.startsWith("user_refresh_token=")) ?? "";

    const res = await request(app)
      .post("/api/v1/users/refresh")
      .set("Cookie", refresh.split(";")[0] ?? "");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { id: 1, username: "lanpham", email: EMAIL } });
    const renewed = res.headers["set-cookie"] as unknown as string[];
    expect(renewed.some((c) => /^user_access_token=.+/.test(c))).toBe(true);
  });

  it("returns 401 INVALID_REFRESH_TOKEN without a cookie", async () => {
    const { app } = buildTestApp();

    const res = await request(app).post("/api/v1/users/refresh");

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_REFRESH_TOKEN");
  });
});
