import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "@/lib/api/client";
import { getHealth } from "@/lib/api/health";
import { ApiConfigError } from "@/lib/config/env";

const BASE = "http://api.test";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiRequest", () => {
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

  it("returns data from a success envelope and sends credentials", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: { ok: 1 } }));

    const data = await apiRequest<{ ok: number }>("/api/v1/example");

    expect(data).toEqual({ ok: 1 });
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/example`,
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("throws ApiError with code, message and details from an error envelope", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, {
        success: false,
        error: { code: "VALIDATION_FAILED", message: "Bad input", details: [{ field: "x" }] },
      }),
    );

    const error = await apiRequest("/api/v1/example").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 422,
      code: "VALIDATION_FAILED",
      message: "Bad input",
      details: [{ field: "x" }],
    });
  });

  it("returns data from a success envelope with HTTP 503 (health exception)", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(503, {
        success: true,
        data: { status: "error", database: "down", uptimeSeconds: 3 },
      }),
    );

    const health = await getHealth();

    expect(health).toEqual({ status: "error", database: "down", uptimeSeconds: 3 });
  });

  it("throws ApiError NETWORK_ERROR when the request fails before a response", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    const error = await apiRequest("/api/v1/health").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ code: "NETWORK_ERROR" });
  });

  it("throws ApiConfigError and sends no request when NEXT_PUBLIC_API_URL is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");

    const error = await apiRequest("/api/v1/health").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiConfigError);
    expect(error).toMatchObject({ message: "Backend URL is not configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
