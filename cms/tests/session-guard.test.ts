import { describe, expect, it } from "vitest";
import { isSessionRejected, needsLoginRedirect } from "@/lib/auth/session-guard";

describe("needsLoginRedirect (FR-56)", () => {
  it("sends a dashboard request without the access cookie to /login", () => {
    expect(needsLoginRedirect("/", false)).toBe(true);
  });

  it("sends a user page request without the access cookie to /login", () => {
    expect(needsLoginRedirect("/user", false)).toBe(true);
    expect(needsLoginRedirect("/user/3/edit", false)).toBe(true);
  });

  it("lets a request with the access cookie through", () => {
    expect(needsLoginRedirect("/", true)).toBe(false);
    expect(needsLoginRedirect("/user", true)).toBe(false);
  });

  it("never redirects the sign-in page itself", () => {
    expect(needsLoginRedirect("/login", false)).toBe(false);
    expect(needsLoginRedirect("/login", true)).toBe(false);
    expect(needsLoginRedirect("/", false, true)).toBe(false);
    expect(needsLoginRedirect("/user", false, true)).toBe(false);
    expect(needsLoginRedirect("/", false, false)).toBe(true);
  });
});

describe("isSessionRejected (FR-56)", () => {
  it("is true for 401 and 403", () => {
    expect(isSessionRejected({ status: 401 })).toBe(true);
    expect(isSessionRejected({ status: 403 })).toBe(true);
  });

  it("is false for a network failure or a server error", () => {
    expect(isSessionRejected({ status: 0 })).toBe(false);
    expect(isSessionRejected({ status: 500 })).toBe(false);
  });

  it("is false for values that are not API errors", () => {
    expect(isSessionRejected(new Error("boom"))).toBe(false);
    expect(isSessionRejected(null)).toBe(false);
    expect(isSessionRejected("401")).toBe(false);
  });
});
