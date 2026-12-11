import { describe, expect, it } from "vitest";
import { AppError } from "../src/errors/app-error.js";
import { ADMIN_EMAIL, ADMIN_PASSWORD, buildAuthStack, seedAdmin } from "./helpers/auth-fixtures.js";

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

describe("AuthService.login", () => {
  it("returns the admin and two tokens for the right password", async () => {
    const stack = buildAuthStack();
    await seedAdmin(stack);

    const result = await stack.service.login(ADMIN_EMAIL, ADMIN_PASSWORD);

    expect(result.admin).toEqual({ id: 1, email: ADMIN_EMAIL });
    expect(stack.tokens.verifyAccess(result.accessToken)).toEqual({ id: 1, email: ADMIN_EMAIL });
    expect(stack.tokens.verifyRefresh(result.refreshToken)).toEqual({ id: 1, email: ADMIN_EMAIL });
  });

  it("rejects a wrong password with INVALID_CREDENTIALS", async () => {
    const stack = buildAuthStack();
    await seedAdmin(stack);

    await expectAppError(
      stack.service.login(ADMIN_EMAIL, "wrong-password"),
      401,
      "INVALID_CREDENTIALS",
    );
  });

  it("rejects an unknown email with the same error as a wrong password", async () => {
    const stack = buildAuthStack();
    await seedAdmin(stack);

    const unknown = await stack.service
      .login("nobody@example.com", "wrong-password")
      .catch((e: unknown) => e);
    const wrong = await stack.service.login(ADMIN_EMAIL, "wrong-password").catch((e: unknown) => e);

    expect(unknown).toBeInstanceOf(AppError);
    expect(unknown).toMatchObject({
      code: "INVALID_CREDENTIALS",
      message: (wrong as AppError).message,
    });
  });
});

describe("AuthService.refresh", () => {
  it("returns a new access token for a valid refresh token", async () => {
    const stack = buildAuthStack();
    await seedAdmin(stack);
    const { refreshToken } = await stack.service.login(ADMIN_EMAIL, ADMIN_PASSWORD);

    const result = await stack.service.refresh(refreshToken);

    expect(result.admin).toEqual({ id: 1, email: ADMIN_EMAIL });
    expect(stack.tokens.verifyAccess(result.accessToken)).toEqual({ id: 1, email: ADMIN_EMAIL });
  });

  it("rejects a missing refresh token", async () => {
    const stack = buildAuthStack();

    await expectAppError(stack.service.refresh(undefined), 401, "INVALID_REFRESH_TOKEN");
  });

  it("rejects an access token used in the refresh cookie", async () => {
    const stack = buildAuthStack();
    await seedAdmin(stack);
    const { accessToken } = await stack.service.login(ADMIN_EMAIL, ADMIN_PASSWORD);

    await expectAppError(stack.service.refresh(accessToken), 401, "INVALID_REFRESH_TOKEN");
  });

  it("rejects a refresh token whose admin no longer exists", async () => {
    const stack = buildAuthStack();
    await seedAdmin(stack);
    const { refreshToken } = await stack.service.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    stack.admins.remove(1);

    await expectAppError(stack.service.refresh(refreshToken), 401, "INVALID_REFRESH_TOKEN");
  });
});
