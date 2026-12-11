import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { logoutUser } from "@/lib/api/users";

const BASE = "http://api.test";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("logout API function (FR-67, FR-68)", () => {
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

  it("posts to /api/v1/users/logout with credentials and returns the data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: { loggedOut: true } }));

    const result = await logoutUser();

    expect(result).toEqual({ loggedOut: true });
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users/logout`,
      expect.objectContaining({ method: "POST", credentials: "include" }),
    );
  });

  it("rejects with an ApiError when the backend fails, so the header can show the error", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(500, { success: false, error: { code: "INTERNAL", message: "Boom" } }),
    );

    await expect(logoutUser()).rejects.toBeInstanceOf(ApiError);
  });
});
