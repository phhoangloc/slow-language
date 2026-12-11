import { buildDictationStack } from "./helpers/dictation-fixtures.js";
import { buildFileStack, FILE_TEST_FOLDER, FILE_TEST_MAX_BYTES } from "./helpers/file-fixtures.js";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Container } from "../src/container.js";
import { HealthController } from "../src/controllers/health.controller.js";
import { RootController } from "../src/controllers/root.controller.js";
import { HealthService } from "../src/services/health.service.js";
import { BcryptPasswordHasher } from "../src/services/password-hasher.js";
import { buildAdminUserStack } from "./helpers/admin-user-fixtures.js";
import { buildAuthStack } from "./helpers/auth-fixtures.js";
import { FakeHealthRepository } from "./helpers/fake-health-repository.js";
import { errorOf } from "./helpers/http.js";

function buildTestApp() {
  const stack = buildAdminUserStack();
  const container: Container = {
    healthController: new HealthController(new HealthService(new FakeHealthRepository(true))),
    rootController: new RootController(),
    userController: stack.controller,
    authController: buildAuthStack().controller,
    adminUserController: stack.adminController,
    requireAdmin: stack.requireAdmin,
    profileController: stack.profileController,
    requireUser: stack.requireUser,
    adminFileController: buildFileStack().controller,
    adminDictationController: buildDictationStack().controller,
    publicDictationController: buildDictationStack().publicController,
    fileMaxBytes: FILE_TEST_MAX_BYTES,
    dictationMaxBytes: FILE_TEST_MAX_BYTES,
    fileFolder: FILE_TEST_FOLDER,
  };
  return { app: createApp(container), stack };
}

const EMAIL = "lan@example.com";

/** Creates an active account and returns its id plus a user cookie for it. */
async function signedInUser(
  stack: ReturnType<typeof buildAdminUserStack>,
  username = "lanpham",
  email = EMAIL,
) {
  const hash = await new BcryptPasswordHasher(4).hash("unused-password");
  const user = await stack.users.create({ username, email, passwordHash: hash, active: true });
  const cookie = `user_access_token=${stack.userTokens.signAccess({ id: user.id, email: user.email })}`;
  return { id: user.id, cookie };
}

/** The 6-digit code the fake mailer last sent. */
function lastCode(stack: ReturnType<typeof buildAdminUserStack>): string {
  const sent = stack.mailer.sentCodes.at(-1);
  if (!sent) throw new Error("no code was sent");
  return sent.code;
}

describe("GET /api/v1/users/me (FR-51, FR-55)", () => {
  it("returns 401 UNAUTHORIZED without a user cookie", async () => {
    const { app } = buildTestApp();

    const res = await request(app).get("/api/v1/users/me");

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });

  it("returns 401 for an admin token, which has the admin audience", async () => {
    const { app, stack } = buildTestApp();
    const admin = stack.adminTokens.signAccess({ id: 1, email: EMAIL });

    const res = await request(app)
      .get("/api/v1/users/me")
      .set("Cookie", `user_access_token=${admin}`);

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("UNAUTHORIZED");
  });

  it("returns 200 with the profile and no password", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);

    const res = await request(app).get("/api/v1/users/me").set("Cookie", me.cookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: { id: me.id, username: "lanpham", email: EMAIL, active: true },
    });
    expect(JSON.stringify(res.body)).not.toContain("password");
  });

  it("returns 403 ACCOUNT_BANNED for a banned account", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);
    stack.users.setState(me.id, { isBanned: true });

    const res = await request(app).get("/api/v1/users/me").set("Cookie", me.cookie);

    expect(res.status).toBe(403);
    expect(errorOf(res).code).toBe("ACCOUNT_BANNED");
  });
});

describe("PATCH /api/v1/users/me (FR-52)", () => {
  it("returns 401 without a cookie and changes nothing", async () => {
    const { app, stack } = buildTestApp();

    const res = await request(app).patch("/api/v1/users/me").send({ username: "newname1" });

    expect(res.status).toBe(401);
    expect(stack.mailer.sentCodes).toHaveLength(0);
  });

  it("returns 202, sends one code to the current email and keeps a pending change", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew01", email: "new@example.com" });

    expect(res.status).toBe(202);
    expect(res.body).toEqual({ success: true, data: { expiresInSeconds: 900 } });
    expect(stack.mailer.sentCodes).toHaveLength(1);
    expect(stack.mailer.sentCodes[0]?.to).toBe(EMAIL);
    expect(lastCode(stack)).toMatch(/^\d{6}$/);
    expect(stack.profileChanges.all()).toHaveLength(1);
  });

  it("returns 400 when the body is empty or the values are invalid", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);

    const empty = await request(app).patch("/api/v1/users/me").set("Cookie", me.cookie).send({});
    const shortName = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "abc" });

    expect(empty.status).toBe(400);
    expect(errorOf(empty).code).toBe("BAD_REQUEST");
    expect(shortName.status).toBe(400);
    expect(stack.mailer.sentCodes).toHaveLength(0);
  });

  it("returns 400 BAD_REQUEST when nothing would change", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lanpham", email: EMAIL });

    expect(res.status).toBe(400);
    expect((res.body as { error: { message: string } }).error.message).toBe("Nothing to change");
    expect(stack.mailer.sentCodes).toHaveLength(0);
  });

  it("returns 409 when the username or email belongs to another account", async () => {
    const { app, stack } = buildTestApp();
    await signedInUser(stack, "takenname", "taken@example.com");
    const me = await signedInUser(stack, "lanpham", EMAIL);

    const username = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "takenname" });
    const email = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ email: "taken@example.com" });

    expect(errorOf(username).code).toBe("USERNAME_TAKEN");
    expect(errorOf(email).code).toBe("EMAIL_TAKEN");
    expect(username.status).toBe(409);
    expect(email.status).toBe(409);
  });

  it("returns 503 and keeps no pending change when the code mail fails", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);
    stack.mailer.setFailing(true);

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew01" });

    expect(res.status).toBe(503);
    expect(errorOf(res).code).toBe("SERVICE_UNAVAILABLE");
    expect(stack.profileChanges.all()).toHaveLength(0);
  });

  it("replaces the pending change with a new code on a second request (UA-16)", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);

    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew01" });
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew02" });

    expect(stack.mailer.sentCodes).toHaveLength(2);
    expect(stack.profileChanges.all()).toHaveLength(1);
  });
});

describe("POST /api/v1/users/me/confirm (FR-53)", () => {
  it("applies the change with the right code and deletes the pending row", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew01", email: "New@Example.com" });

    const res = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: lastCode(stack) });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: { id: me.id, username: "lannew01", email: "new@example.com", active: true },
    });
    expect(stack.profileChanges.all()).toHaveLength(0);
  });

  it("returns 400 INVALID_CONFIRM_CODE for a wrong code and for no pending change", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);

    const none = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: "123456" });
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew01" });
    const wrong = lastCode(stack) === "000000" ? "111111" : "000000";
    const res = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: wrong });

    expect(none.status).toBe(400);
    expect(errorOf(none).code).toBe("INVALID_CONFIRM_CODE");
    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("INVALID_CONFIRM_CODE");
    expect(stack.profileChanges.all()[0]?.attempts).toBe(1);
  });

  it("deletes the pending change after 5 wrong codes (UA-17)", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew01" });
    const right = lastCode(stack);
    const wrong = right === "000000" ? "111111" : "000000";

    for (let i = 0; i < 5; i++) {
      await request(app)
        .post("/api/v1/users/me/confirm")
        .set("Cookie", me.cookie)
        .send({ code: wrong });
    }
    const afterLimit = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: right });

    expect(stack.profileChanges.all()).toHaveLength(0);
    expect(afterLimit.status).toBe(400);
    expect(errorOf(afterLimit).code).toBe("INVALID_CONFIRM_CODE");
  });

  it("returns 400 for an expired code and removes the pending change", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "lannew01" });
    const row = stack.profileChanges.all()[0];
    if (!row) throw new Error("no pending change");
    row.expiresAt = new Date(Date.now() - 1000);

    const res = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: lastCode(stack) });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("INVALID_CONFIRM_CODE");
    expect(stack.profileChanges.all()).toHaveLength(0);
  });

  it("returns 400 for a code that is not 6 digits", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);

    const res = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: "12ab" });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
  });

  it("refuses the old refresh token after an email change (FR-55, UA-18)", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInUser(stack);
    const refresh = stack.userTokens.signRefresh({ id: me.id, email: EMAIL });
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ email: "moved@example.com" });
    await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: lastCode(stack) });

    const res = await request(app)
      .post("/api/v1/users/refresh")
      .set("Cookie", `user_refresh_token=${refresh}`);

    expect(res.status).toBe(401);
    expect(errorOf(res).code).toBe("INVALID_REFRESH_TOKEN");
  });
});
