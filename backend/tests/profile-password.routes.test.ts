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

const OLD_PASSWORD = "old-password-1";
const NEW_PASSWORD = "new-password-2";
const EMAIL = "pw@example.com";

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

/** An active account whose password is OLD_PASSWORD, with a user cookie for it. */
async function signedInWithPassword(stack: ReturnType<typeof buildAdminUserStack>) {
  const hash = await new BcryptPasswordHasher(4).hash(OLD_PASSWORD);
  const user = await stack.users.create({
    username: "pwuser1",
    email: EMAIL,
    passwordHash: hash,
    active: true,
  });
  const cookie = `user_access_token=${stack.userTokens.signAccess({ id: user.id, email: user.email })}`;
  return { id: user.id, cookie };
}

function lastCode(stack: ReturnType<typeof buildAdminUserStack>): string {
  const sent = stack.mailer.sentCodes.at(-1);
  if (!sent) throw new Error("no code was sent");
  return sent.code;
}

describe("password change in the profile (USER-07, UA-20)", () => {
  it("returns 202 for a new password, sends the code and keeps only a hash of the password", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInWithPassword(stack);

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ password: NEW_PASSWORD });

    expect(res.status).toBe(202);
    expect(stack.mailer.sentCodes).toHaveLength(1);
    const pending = stack.profileChanges.all()[0];
    expect(pending?.passwordHash).toMatch(/^\$2/);
    expect(pending?.passwordHash).not.toBe(NEW_PASSWORD);
  });

  it("returns 400 'Nothing to change' when the new password equals the current one", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInWithPassword(stack);

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ password: OLD_PASSWORD });

    expect(res.status).toBe(400);
    expect((res.body as { error: { message: string } }).error.message).toBe("Nothing to change");
    expect(stack.mailer.sentCodes).toHaveLength(0);
  });

  it("returns 400 for a password shorter than 8 characters", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInWithPassword(stack);

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ password: "short" });

    expect(res.status).toBe(400);
    expect(errorOf(res).code).toBe("BAD_REQUEST");
    expect(stack.mailer.sentCodes).toHaveLength(0);
  });

  it("after the right code, the new password logs in and the old one does not", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInWithPassword(stack);
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ password: NEW_PASSWORD });

    const confirmed = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: lastCode(stack) });
    const withNew = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: NEW_PASSWORD });
    const withOld = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: OLD_PASSWORD });

    expect(confirmed.status).toBe(200);
    expect(withNew.status).toBe(200);
    expect(withOld.status).toBe(401);
    expect(errorOf(withOld).code).toBe("INVALID_CREDENTIALS");
  });

  it("changes username and password together with one code", async () => {
    const { app, stack } = buildTestApp();
    const me = await signedInWithPassword(stack);
    await request(app)
      .patch("/api/v1/users/me")
      .set("Cookie", me.cookie)
      .send({ username: "pwuser2", password: NEW_PASSWORD });

    const confirmed = await request(app)
      .post("/api/v1/users/me/confirm")
      .set("Cookie", me.cookie)
      .send({ code: lastCode(stack) });
    const login = await request(app)
      .post("/api/v1/users/login")
      .send({ email: EMAIL, password: NEW_PASSWORD });

    expect(confirmed.status).toBe(200);
    expect((confirmed.body as { data: { username: string } }).data.username).toBe("pwuser2");
    expect(login.status).toBe(200);
  });
});
