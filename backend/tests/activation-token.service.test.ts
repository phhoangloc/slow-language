import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { JwtActivationTokenService } from "../src/services/activation-token.service.js";

const SECRET = "test-activation-secret-0123456789-tuvwxyz";

describe("JwtActivationTokenService", () => {
  it("verifies its own token and returns the account", () => {
    const service = new JwtActivationTokenService({ secret: SECRET, ttlSeconds: 86400 });

    const token = service.sign(42, "lan@example.com");

    expect(service.verify(token)).toEqual({ id: 42, email: "lan@example.com" });
  });

  it("expires the token after the configured TTL (exp - iat equals the TTL)", () => {
    const service = new JwtActivationTokenService({ secret: SECRET, ttlSeconds: 86400 });

    const payload = jwt.decode(service.sign(1, "a@example.com")) as { iat: number; exp: number };

    expect(payload.exp - payload.iat).toBe(86400);
  });

  it("refuses an expired token", () => {
    const expired = jwt.sign(
      { email: "a@example.com", type: "activation", aud: "activation" },
      SECRET,
      {
        subject: "1",
        expiresIn: -10,
      },
    );
    const service = new JwtActivationTokenService({ secret: SECRET, ttlSeconds: 86400 });

    expect(service.verify(expired)).toBeNull();
  });

  it("refuses an access-style token signed with the same secret", () => {
    const other = jwt.sign({ email: "a@example.com", type: "access", aud: "user" }, SECRET, {
      subject: "1",
      expiresIn: 60,
    });
    const service = new JwtActivationTokenService({ secret: SECRET, ttlSeconds: 86400 });

    expect(service.verify(other)).toBeNull();
  });

  it("refuses a token signed with another secret and garbage input", () => {
    const service = new JwtActivationTokenService({ secret: SECRET, ttlSeconds: 86400 });
    const foreign = new JwtActivationTokenService({
      secret: "another-secret-0123456789-abcdefghijklmn",
      ttlSeconds: 86400,
    }).sign(1, "a@example.com");

    expect(service.verify(foreign)).toBeNull();
    expect(service.verify("garbage")).toBeNull();
  });
});
