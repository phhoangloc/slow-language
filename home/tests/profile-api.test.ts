import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { confirmProfileChange, getMe, requestProfileChange } from "@/lib/api/profile";
import { profileError } from "@/lib/auth/profile-messages";
import { loadProfile } from "@/lib/profile/load-profile";

const BASE = "http://api.test";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const PROFILE = { id: 7, username: "lanpham", email: "lan@example.com", active: true };

describe("profile API functions (FR-51 … FR-53)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("getMe reads /api/v1/users/me with credentials", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: PROFILE }));

    const profile = await getMe();

    expect(profile.username).toBe("lanpham");
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users/me`,
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("requestProfileChange sends only the changed fields with PATCH", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(202, { success: true, data: { expiresInSeconds: 900 } }),
    );

    const result = await requestProfileChange({ email: "new@example.com" });

    expect(result.expiresInSeconds).toBe(900);
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users/me`,
      expect.objectContaining({ method: "PATCH" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ email: "new@example.com" });
  });

  it("confirmProfileChange posts the code to /api/v1/users/me/confirm", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: PROFILE }));

    await confirmProfileChange("482913");

    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users/me/confirm`,
      expect.objectContaining({ method: "POST" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ code: "482913" });
  });
});

describe("loadProfile (FR-51)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns the profile directly when the session is valid", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: PROFILE }));

    expect(await loadProfile()).toEqual(PROFILE);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("renews an expired access token with the refresh cookie, then returns the profile", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(401, { success: false, error: { code: "UNAUTHORIZED", message: "x" } }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: { id: 7 } }))
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: PROFILE }));

    expect(await loadProfile()).toEqual(PROFILE);
    expect(fetchMock.mock.calls[1]?.[0]).toBe(`${BASE}/api/v1/users/refresh`);
  });

  it("returns null when there is no session and no valid refresh cookie", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(401, { success: false, error: { code: "UNAUTHORIZED", message: "x" } }),
      )
      .mockResolvedValueOnce(
        jsonResponse(401, {
          success: false,
          error: { code: "INVALID_REFRESH_TOKEN", message: "x" },
        }),
      );

    expect(await loadProfile()).toBeNull();
  });
});

describe("profileError", () => {
  it("puts USERNAME_TAKEN and EMAIL_TAKEN on their field", () => {
    expect(profileError(new ApiError(409, "USERNAME_TAKEN", "x")).field).toBe("username");
    expect(profileError(new ApiError(409, "EMAIL_TAKEN", "x")).field).toBe("email");
  });

  it("shows the code message for INVALID_CONFIRM_CODE", () => {
    expect(profileError(new ApiError(400, "INVALID_CONFIRM_CODE", "x")).message).toBe(
      "The code is not valid or has expired.",
    );
  });

  it("never shows raw backend text for unknown errors", () => {
    expect(profileError(new ApiError(500, "INTERNAL_ERROR", "stack: secret")).message).toBe(
      "Could not save your profile. Try again.",
    );
  });
});
