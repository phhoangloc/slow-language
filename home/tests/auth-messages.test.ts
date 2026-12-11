import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import {
  ACTIVATION_INVALID,
  LOGIN_FAILED,
  SIGNUP_FAILED,
  loginError,
  signupError,
} from "@/lib/auth/messages";

describe("signupError (FR-43)", () => {
  it("puts USERNAME_TAKEN on the username field", () => {
    const result = signupError(new ApiError(409, "USERNAME_TAKEN", "backend text"));

    expect(result.field).toBe("username");
    expect(result.message).toBe("This username is already taken.");
  });

  it("puts EMAIL_TAKEN on the email field", () => {
    const result = signupError(new ApiError(409, "EMAIL_TAKEN", "backend text"));

    expect(result.field).toBe("email");
  });

  it("shows the generic message for any other error, without the backend text", () => {
    expect(signupError(new ApiError(503, "SERVICE_UNAVAILABLE", "stack text"))).toEqual({
      message: SIGNUP_FAILED,
    });
    expect(signupError(new Error("network"))).toEqual({ message: SIGNUP_FAILED });
  });
});

describe("loginError (FR-44)", () => {
  it("maps each login code to its message", () => {
    expect(loginError(new ApiError(401, "INVALID_CREDENTIALS", "x"))).toBe(
      "Email or password is incorrect",
    );
    expect(loginError(new ApiError(403, "ACCOUNT_NOT_ACTIVE", "x"))).toBe(
      "Confirm your email first. Check your inbox for the activation link.",
    );
    expect(loginError(new ApiError(403, "ACCOUNT_BANNED", "x"))).toBe(
      "This account cannot log in.",
    );
  });

  it("shows the generic message for other errors", () => {
    expect(loginError(new ApiError(500, "INTERNAL_ERROR", "x"))).toBe(LOGIN_FAILED);
    expect(loginError(new Error("network"))).toBe(LOGIN_FAILED);
  });
});

describe("activation messages (FR-45)", () => {
  it("uses the invalid-link text for the fallback message", () => {
    expect(ACTIVATION_INVALID).toBe("This link is not valid or has expired.");
  });
});
