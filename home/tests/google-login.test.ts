import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { googleLoginError } from "@/lib/auth/messages";

describe("googleLoginError (FR-42)", () => {
  it("explains a token that Google did not verify", () => {
    expect(googleLoginError(new ApiError(401, "INVALID_GOOGLE_TOKEN", "x"))).toBe(
      "The Google sign-in could not be verified. Try again.",
    );
  });

  it("reuses the login messages for account state errors (FR-39)", () => {
    expect(googleLoginError(new ApiError(403, "ACCOUNT_BANNED", "x"))).toBe(
      "This account cannot log in.",
    );
    expect(googleLoginError(new ApiError(403, "ACCOUNT_NOT_ACTIVE", "x"))).toBe(
      "Confirm your email first. Check your inbox for the activation link.",
    );
  });

  it("says when Google login is not configured", () => {
    expect(googleLoginError(new ApiError(503, "SERVICE_UNAVAILABLE", "x"))).toBe(
      "Google login is not available right now.",
    );
  });
});
