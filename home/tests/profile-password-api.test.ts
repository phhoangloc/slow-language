import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestProfileChange } from "@/lib/api/profile";

const BASE = "http://api.test";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("requestProfileChange with a new password (UA-20)", () => {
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

  it("sends the password alone with PATCH and credentials", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(202, { success: true, data: { expiresInSeconds: 900 } }),
    );

    await requestProfileChange({ password: "new-password-2" });

    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users/me`,
      expect.objectContaining({ method: "PATCH", credentials: "include" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ password: "new-password-2" });
  });

  it("sends the password together with the other changed fields", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(202, { success: true, data: { expiresInSeconds: 900 } }),
    );

    await requestProfileChange({ username: "lannew01", password: "new-password-2" });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({
      username: "lannew01",
      password: "new-password-2",
    });
  });
});
