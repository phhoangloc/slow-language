import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { INVALID_CREDENTIALS_MESSAGE, SIGN_IN_FAILED_MESSAGE, signIn } from "@/lib/auth/sign-in";

describe("signIn (FR-25 messages)", () => {
  it("returns ok and sends the email and password to the API client", async () => {
    const calls: [string, string][] = [];
    const login = (email: string, password: string) => {
      calls.push([email, password]);
      return Promise.resolve({ id: 1, email });
    };

    const result = await signIn("admin@example.com", "correct horse", login);

    expect(result).toEqual({ ok: true });
    expect(calls).toEqual([["admin@example.com", "correct horse"]]);
  });

  it("shows 'Email or password is incorrect' for INVALID_CREDENTIALS", async () => {
    const login = () => Promise.reject(new ApiError(401, "INVALID_CREDENTIALS", "backend text"));

    const result = await signIn("admin@example.com", "wrong", login);

    expect(result).toEqual({ ok: false, message: INVALID_CREDENTIALS_MESSAGE });
    expect(INVALID_CREDENTIALS_MESSAGE).toBe("Email or password is incorrect");
  });

  it("shows 'Sign-in failed. Try again.' for other API errors", async () => {
    const login = () => Promise.reject(new ApiError(0, "NETWORK_ERROR", "Backend unreachable"));

    const result = await signIn("admin@example.com", "pw", login);

    expect(result).toEqual({ ok: false, message: SIGN_IN_FAILED_MESSAGE });
  });

  it("never shows the raw backend message", async () => {
    const login = () =>
      Promise.reject(new ApiError(500, "INTERNAL_ERROR", "stack trace: secret-detail"));

    const result = await signIn("admin@example.com", "pw", login);

    expect(result).toEqual({ ok: false, message: SIGN_IN_FAILED_MESSAGE });
  });

  it("shows the generic message for an unexpected thrown value", async () => {
    const login = () => Promise.reject(new Error("boom"));

    const result = await signIn("admin@example.com", "pw", login);

    expect(result).toEqual({ ok: false, message: SIGN_IN_FAILED_MESSAGE });
  });
});
