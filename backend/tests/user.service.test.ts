import { describe, expect, it } from "vitest";
import { AppError } from "../src/errors/app-error.js";
import { buildUserStack } from "./helpers/user-fixtures.js";

const newUser = {
  username: "lanpham",
  email: "lan@example.com",
  password: "correct horse",
};

/** Pulls the token out of the activation link that the fake mailer recorded. */
function tokenFromLastMail(mailer: { sent: { link: string }[] }): string {
  const link = mailer.sent.at(-1)?.link;
  if (!link) throw new Error("no activation mail was sent");
  return new URL(link).searchParams.get("token") ?? "";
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

describe("UserService.register", () => {
  it("creates an inactive account with a bcrypt hash and never returns the password", async () => {
    const { service, users } = buildUserStack();

    const result = await service.register(newUser);

    expect(result).toEqual({ id: 1, username: "lanpham", email: "lan@example.com", active: false });
    expect(result).not.toHaveProperty("password");
    expect(users.all()[0]?.password.startsWith("$2")).toBe(true);
    expect(users.all()[0]?.password).not.toContain("correct horse");
  });

  it("sends one activation mail with the link to the home site", async () => {
    const { service, mailer } = buildUserStack();

    await service.register(newUser);

    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]?.to).toBe("lan@example.com");
    expect(mailer.sent[0]?.link.startsWith("http://localhost:3000/activate?token=")).toBe(true);
  });

  it("rejects a duplicate username with USERNAME_TAKEN", async () => {
    const { service } = buildUserStack();
    await service.register(newUser);

    await expectAppError(
      service.register({ ...newUser, email: "other@example.com" }),
      409,
      "USERNAME_TAKEN",
    );
  });

  it("rejects a duplicate email with EMAIL_TAKEN", async () => {
    const { service } = buildUserStack();
    await service.register(newUser);

    await expectAppError(
      service.register({ ...newUser, username: "otheruser" }),
      409,
      "EMAIL_TAKEN",
    );
  });

  it("removes the account and returns 503 when the mail cannot be sent (UA-09)", async () => {
    const { service, mailer, users } = buildUserStack();
    mailer.setFailing(true);

    await expectAppError(service.register(newUser), 503, "SERVICE_UNAVAILABLE");
    expect(users.all()).toHaveLength(0);
  });
});

describe("UserService.activate", () => {
  it("sets active to true for a valid token", async () => {
    const { service, mailer, users } = buildUserStack();
    await service.register(newUser);

    const result = await service.activate(tokenFromLastMail(mailer));

    expect(result).toEqual({ id: 1, active: true });
    expect(users.all()[0]?.active).toBe(true);
  });

  it("is idempotent: activating twice returns active true both times", async () => {
    const { service, mailer } = buildUserStack();
    await service.register(newUser);
    const token = tokenFromLastMail(mailer);

    await service.activate(token);
    const again = await service.activate(token);

    expect(again).toEqual({ id: 1, active: true });
  });

  it("rejects a malformed token with INVALID_ACTIVATION_TOKEN", async () => {
    const { service } = buildUserStack();

    await expectAppError(service.activate("not-a-token"), 400, "INVALID_ACTIVATION_TOKEN");
  });

  it("rejects a token whose account no longer exists", async () => {
    const { service, mailer, users } = buildUserStack();
    await service.register(newUser);
    const token = tokenFromLastMail(mailer);
    await users.delete(1);

    await expectAppError(service.activate(token), 400, "INVALID_ACTIVATION_TOKEN");
  });

  it("rejects a token issued for an email the account no longer has", async () => {
    const { service, activationTokens } = buildUserStack();
    await service.register(newUser);
    const stale = activationTokens.sign(1, "old-address@example.com");

    await expectAppError(service.activate(stale), 400, "INVALID_ACTIVATION_TOKEN");
  });
});
