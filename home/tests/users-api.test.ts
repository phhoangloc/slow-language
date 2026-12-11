import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activateUser, loginUser, registerUser } from "@/lib/api/users";

const BASE = "http://api.test";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("user API functions", () => {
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

  it("registerUser posts the body to /api/v1/users with credentials", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(201, {
        success: true,
        data: { id: 1, username: "lanpham", email: "lan@example.com", active: false },
      }),
    );

    const user = await registerUser({
      username: "lanpham",
      email: "lan@example.com",
      password: "correct horse",
    });

    expect(user.active).toBe(false);
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users`,
      expect.objectContaining({ method: "POST", credentials: "include" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({
      username: "lanpham",
      email: "lan@example.com",
      password: "correct horse",
    });
  });

  it("activateUser posts the token to /api/v1/users/activate", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { success: true, data: { id: 1, active: true } }),
    );

    const result = await activateUser("token-value");

    expect(result).toEqual({ id: 1, active: true });
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users/activate`,
      expect.objectContaining({ method: "POST" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ token: "token-value" });
  });

  it("loginUser posts the credentials to /api/v1/users/login and returns the user", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        success: true,
        data: { id: 1, username: "lanpham", email: "lan@example.com" },
      }),
    );

    const user = await loginUser("lan@example.com", "correct horse");

    expect(user.username).toBe("lanpham");
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/users/login`,
      expect.objectContaining({ method: "POST", credentials: "include" }),
    );
  });
});
