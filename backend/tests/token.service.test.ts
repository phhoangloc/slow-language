import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { JwtTokenService } from "../src/services/token.service.js";

const ACCESS_SECRET = "test-access-secret-0123456789-abcdefghij";
const REFRESH_SECRET = "test-refresh-secret-0123456789-klmnopqrs";
const subject = { id: 7, email: "lan@example.com" };

function makeService(audience = "admin", accessTtl = 900, refreshTtl = 604800) {
  return new JwtTokenService({
    accessSecret: ACCESS_SECRET,
    refreshSecret: REFRESH_SECRET,
    accessTtlSeconds: accessTtl,
    refreshTtlSeconds: refreshTtl,
    audience,
  });
}

describe("JwtTokenService", () => {
  it("verifies its own access and refresh tokens and returns the subject", () => {
    const service = makeService();

    expect(service.verifyAccess(service.signAccess(subject))).toEqual(subject);
    expect(service.verifyRefresh(service.signRefresh(subject))).toEqual(subject);
  });

  it("rejects an access token where a refresh token is expected, and the reverse", () => {
    const service = makeService();

    expect(service.verifyRefresh(service.signAccess(subject))).toBeNull();
    expect(service.verifyAccess(service.signRefresh(subject))).toBeNull();
  });

  it("sets the expiry from the configured TTL (exp - iat equals the TTL)", () => {
    const service = makeService("admin", 900, 604800);

    const access = jwt.decode(service.signAccess(subject)) as { iat: number; exp: number };
    const refresh = jwt.decode(service.signRefresh(subject)) as { iat: number; exp: number };

    expect(access.exp - access.iat).toBe(900);
    expect(refresh.exp - refresh.iat).toBe(604800);
  });

  it("refuses a token issued for another audience, even with the same secret", () => {
    const admin = makeService("admin");
    const user = makeService("user");

    expect(user.verifyAccess(admin.signAccess(subject))).toBeNull();
    expect(admin.verifyAccess(user.signAccess(subject))).toBeNull();
  });

  it("refuses a token with a tampered signature or an expired token", () => {
    const service = makeService();
    const token = service.signAccess(subject);
    const tampered = `${token.slice(0, -2)}xx`;
    const expired = jwt.sign(
      { email: subject.email, type: "access", aud: "admin" },
      ACCESS_SECRET,
      {
        subject: "7",
        expiresIn: -10,
      },
    );

    expect(service.verifyAccess(tampered)).toBeNull();
    expect(service.verifyAccess(expired)).toBeNull();
  });

  it("returns null for garbage input", () => {
    expect(makeService().verifyAccess("not-a-jwt")).toBeNull();
  });
});
