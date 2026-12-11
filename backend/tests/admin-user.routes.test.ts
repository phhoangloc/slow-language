import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { errorOf } from "./helpers/http.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";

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

/** A cookie header carrying an admin access token (aud "admin"). */
function adminCookie(stack: ReturnType<typeof buildAdminUserStack>): string {
  return `access_token=${stack.adminTokens.signAccess({ id: 1, email: "admin@example.com" })}`;
}

const newUser = {
  username: "lanpham",
  email: "Lan@Example.com",
  password: "correct horse",
};

describe("GET /api/v1/admin/users (FR-46)", () => {
  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app } = buildTestApp();

    const res = await request(app).get("/api/v1/admin/users");

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });

  it("returns 401 UNAUTHORIZED for a user token, which has the audience user", async () => {
    const { app, stack } = buildTestApp();
    const userAccess = stack.userTokens.signAccess({ id: 1, email: "lan@example.com" });

    const res = await request(app)
      .get("/api/v1/admin/users")
      .set("Cookie", `access_token=${userAccess}`);

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });

  it("returns 200 with the accounts and no password field", async () => {
    const { app, stack } = buildTestApp();
    await request(app).post("/api/v1/admin/users").set("Cookie", adminCookie(stack)).send(newUser);

    const res = await request(app).get("/api/v1/admin/users").set("Cookie", adminCookie(stack));

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: [
        {
          id: 1,
          username: "lanpham",
          email: "lan@example.com",
          active: true,
          isBanned: false,
        },
      ],
    });
    expect(JSON.stringify(res.body)).not.toContain("password");
  });
});

describe("POST /api/v1/admin/users (FR-47)", () => {
  it("returns 401 UNAUTHORIZED without an admin token and creates nothing", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app).post("/api/v1/admin/users").send(newUser);

    expect(res.status).toBe(401);
    expect(stack.users.all()).toHaveLength(0);
  });

  it("returns 201 with an active account by default and sends no activation mail", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/users")
      .set("Cookie", adminCookie(stack))
      .send(newUser);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      success: true,
      data: { id: 1, username: "lanpham", email: "lan@example.com", active: true },
    });
    expect(JSON.stringify(res.body)).not.toContain("password");
    expect(stack.mailer.sent).toHaveLength(0);
  });

  it("creates an inactive account when active is false", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/users")
      .set("Cookie", adminCookie(stack))
      .send({ ...newUser, active: false });

    expect(res.status).toBe(201);
    expect((res.body as { data: { active: boolean } }).data.active).toBe(false);
  });

  it("returns 409 USERNAME_TAKEN for a duplicate username", async () => {
    const { app, stack } = buildTestApp();
    await request(app).post("/api/v1/admin/users").set("Cookie", adminCookie(stack)).send(newUser);

    const res = await request(app)
      .post("/api/v1/admin/users")
      .set("Cookie", adminCookie(stack))
      .send({ ...newUser, email: "other@example.com" });

    expect(res.status).toBe(409);
    expect(errorOf(res).code).toBe("USERNAME_TAKEN");
  });

  it("returns 409 EMAIL_TAKEN for a duplicate email", async () => {
    const { app, stack } = buildTestApp();
    await request(app).post("/api/v1/admin/users").set("Cookie", adminCookie(stack)).send(newUser);

    const res = await request(app)
      .post("/api/v1/admin/users")
      .set("Cookie", adminCookie(stack))
      .send({ ...newUser, username: "otheruser" });

    expect(res.status).toBe(409);
    expect(errorOf(res).code).toBe("EMAIL_TAKEN");
  });

  it("returns 400 BAD_REQUEST for an invalid body", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .post("/api/v1/admin/users")
      .set("Cookie", adminCookie(stack))
      .send({ ...newUser, username: "short", active: "yes" });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });
});

describe("PATCH /api/v1/admin/users/:id (FR-48, FR-49)", () => {
  /** Creates an active account through the admin API and returns its id. */
  async function createAccount(
    app: ReturnType<typeof buildTestApp>["app"],
    stack: ReturnType<typeof buildAdminUserStack>,
    username = "lanpham",
    email = "lan@example.com",
  ) {
    const res = await request(app)
      .post("/api/v1/admin/users")
      .set("Cookie", adminCookie(stack))
      .send({ username, email, password: "correct horse" });
    return (res.body as { data: { id: number } }).data.id;
  }

  it("returns 401 UNAUTHORIZED without an admin token", async () => {
    const { app, stack } = buildTestApp();
    const id = await createAccount(app, stack);

    const res = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .send({ isBanned: true });

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });

  it("bans an account, and the banned account cannot log in (FR-49, FR-39)", async () => {
    const { app, stack } = buildTestApp();
    const id = await createAccount(app, stack);

    const patched = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ isBanned: true });
    const login = await request(app)
      .post("/api/v1/users/login")
      .send({ email: "lan@example.com", password: "correct horse" });

    expect(patched.status).toBe(200);
    expect((patched.body as { data: { isBanned: boolean } }).data.isBanned).toBe(true);
    expect(login.status).toBe(403);
    expect(errorOf(login).code).toBe("ACCOUNT_BANNED");
  });

  it("unbans an account, and login works again", async () => {
    const { app, stack } = buildTestApp();
    const id = await createAccount(app, stack);
    await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ isBanned: true });

    const unbanned = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ isBanned: false });
    const login = await request(app)
      .post("/api/v1/users/login")
      .send({ email: "lan@example.com", password: "correct horse" });

    expect(unbanned.status).toBe(200);
    expect(login.status).toBe(200);
  });

  it("changes the username and the email", async () => {
    const { app, stack } = buildTestApp();
    const id = await createAccount(app, stack);

    const res = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ username: "lanrenamed", email: "New@Example.com" });

    expect(res.status).toBe(200);
    expect((res.body as { data: unknown }).data).toEqual({
      id,
      username: "lanrenamed",
      email: "new@example.com",
      active: true,
      isBanned: false,
    });
  });

  it("returns 404 NOT_FOUND for an unknown id", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app)
      .patch("/api/v1/admin/users/999")
      .set("Cookie", adminCookie(stack))
      .send({ isBanned: true });

    expect(res.status).toBe(404);
    expect(errorOf(res).code).toBe("NOT_FOUND");
  });

  it("returns 400 BAD_REQUEST for an invalid id, an empty body or an invalid value", async () => {
    const { app, stack } = buildTestApp();
    const id = await createAccount(app, stack);

    const badId = await request(app)
      .patch("/api/v1/admin/users/abc")
      .set("Cookie", adminCookie(stack))
      .send({ isBanned: true });
    const empty = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({});
    const badValue = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ isBanned: "yes" });

    expect(badId.status).toBe(400);
    expect(empty.status).toBe(400);
    expect(badValue.status).toBe(400);
    expect(errorOf(badValue).code).toBe("BAD_REQUEST");
  });

  it("returns 409 when the new username or email belongs to another account", async () => {
    const { app, stack } = buildTestApp();
    await createAccount(app, stack, "takenname", "taken@example.com");
    const id = await createAccount(app, stack, "lanpham", "lan@example.com");

    const username = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ username: "takenname" });
    const email = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ email: "taken@example.com" });

    expect(username.status).toBe(409);
    expect(errorOf(username).code).toBe("USERNAME_TAKEN");
    expect(email.status).toBe(409);
    expect(errorOf(email).code).toBe("EMAIL_TAKEN");
  });

  it("accepts the account's own current username and email without a conflict", async () => {
    const { app, stack } = buildTestApp();
    const id = await createAccount(app, stack);

    const res = await request(app)
      .patch(`/api/v1/admin/users/${String(id)}`)
      .set("Cookie", adminCookie(stack))
      .send({ username: "lanpham", email: "lan@example.com" });

    expect(res.status).toBe(200);
  });
});
