import { describe, expect, it } from "vitest";
import { BcryptPasswordHasher } from "../src/services/password-hasher.js";

describe("BcryptPasswordHasher", () => {
  // Cost 4 keeps the tests fast; production uses the default cost of 12.
  const hasher = new BcryptPasswordHasher(4);

  it("stores a bcrypt hash, never the plain password", async () => {
    const hash = await hasher.hash("correct horse");

    expect(hash.startsWith("$2")).toBe(true);
    expect(hash).not.toContain("correct horse");
  });

  it("accepts the right password and rejects a wrong one", async () => {
    const hash = await hasher.hash("correct horse");

    await expect(hasher.compare("correct horse", hash)).resolves.toBe(true);
    await expect(hasher.compare("wrong password", hash)).resolves.toBe(false);
  });

  it("uses the default cost of 12 when none is given", async () => {
    const hash = await new BcryptPasswordHasher().hash("abcdefgh");

    expect(hash.startsWith("$2a$12$") || hash.startsWith("$2b$12$")).toBe(true);
  });
});
