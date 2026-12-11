import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiConfigError, getApiBaseUrl } from "@/lib/config/env";

describe("getApiBaseUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the configured URL without a trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000/");

    expect(getApiBaseUrl()).toBe("http://localhost:4000");
  });

  it("throws ApiConfigError when the variable is unset", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");

    expect(() => getApiBaseUrl()).toThrow(ApiConfigError);
    expect(() => getApiBaseUrl()).toThrow("Backend URL is not configured");
  });

  it("throws ApiConfigError when the value is not a URL", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "not a url");

    expect(() => getApiBaseUrl()).toThrow("Backend URL is not a valid URL");
  });
});
