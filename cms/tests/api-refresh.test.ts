import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "@/lib/api/client";
import { login } from "@/lib/api/auth";

const BASE = "http://api.test";
const REFRESH = `${BASE}/api/v1/auth/refresh`;

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const EXPIRED = json(401, {
  success: false,
  error: { code: "UNAUTHORIZED", message: "Sign in again" },
});
const OK_DATA = json(200, { success: true, data: { id: 7 } });
const REFRESHED = json(200, { success: true, data: { id: 1 } });
const REFRESH_REJECTED = json(401, {
  success: false,
  error: { code: "INVALID_REFRESH_TOKEN", message: "Session expired. Sign in again." },
});

/** Routes each URL to its answers in order; the last answer repeats. */
function route(answers: Record<string, Response[]>) {
  const counts: Record<string, number> = {};
  return vi.fn((url: string) => {
    const list = answers[url];
    if (!list) throw new Error(`unexpected ${url}`);
    const i = counts[url] ?? 0;
    counts[url] = i + 1;
    const response = list[Math.min(i, list.length - 1)];
    if (!response) throw new Error(`no answer for ${url}`);
    return Promise.resolve(response.clone());
  });
}

describe("session refresh on 401 (FR-56)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("refreshes once and sends the request again", async () => {
    const fetchMock = route({
      [`${BASE}/api/v1/admin/dictations`]: [EXPIRED, OK_DATA],
      [REFRESH]: [REFRESHED],
    });
    vi.stubGlobal("fetch", fetchMock);

    const data = await apiRequest<{ id: number }>("/api/v1/admin/dictations");
    expect(data).toEqual({ id: 7 });
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      `${BASE}/api/v1/admin/dictations`,
      REFRESH,
      `${BASE}/api/v1/admin/dictations`,
    ]);
  });

  it("throws the original 401 when the refresh is rejected", async () => {
    const fetchMock = route({
      [`${BASE}/api/v1/admin/dictations`]: [EXPIRED],
      [REFRESH]: [REFRESH_REJECTED],
    });
    vi.stubGlobal("fetch", fetchMock);

    const err = await apiRequest("/api/v1/admin/dictations").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(401);
    expect((err as ApiError).code).toBe("UNAUTHORIZED");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shares one refresh between concurrent calls", async () => {
    const fetchMock = route({
      [`${BASE}/api/v1/admin/dictations`]: [EXPIRED, OK_DATA],
      [`${BASE}/api/v1/admin/users`]: [EXPIRED, OK_DATA],
      [REFRESH]: [REFRESHED],
    });
    vi.stubGlobal("fetch", fetchMock);

    await Promise.all([apiRequest("/api/v1/admin/dictations"), apiRequest("/api/v1/admin/users")]);
    const refreshes = fetchMock.mock.calls.filter((c) => c[0] === REFRESH);
    expect(refreshes).toHaveLength(1);
  });

  it("retries at most once, so a second 401 does not loop", async () => {
    const fetchMock = route({
      [`${BASE}/api/v1/admin/dictations`]: [EXPIRED],
      [REFRESH]: [REFRESHED],
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiRequest("/api/v1/admin/dictations")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does not refresh for a wrong password on login", async () => {
    const fetchMock = route({
      [`${BASE}/api/v1/auth/login`]: [
        json(401, { success: false, error: { code: "INVALID_CREDENTIALS", message: "Wrong" } }),
      ],
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(login("a@b.c", "x")).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
