import { AuthController } from "../../src/controllers/auth.controller.js";
import { AuthService } from "../../src/services/auth.service.js";
import { BcryptPasswordHasher } from "../../src/services/password-hasher.js";
import { JwtTokenService } from "../../src/services/token.service.js";
import { FakeAdminRepository } from "./fake-admin-repository.js";

export const ADMIN_EMAIL = "admin@example.com";
export const ADMIN_PASSWORD = "correct horse";

/** Builds the admin auth stack with no admins. Synchronous, so route tests can use it directly. */
export function buildAuthStack() {
  const admins = new FakeAdminRepository();
  // bcrypt cost 4 keeps the tests fast.
  const hasher = new BcryptPasswordHasher(4);
  const tokens = new JwtTokenService({
    accessSecret: "test-access-secret-0123456789-abcdefghij",
    refreshSecret: "test-refresh-secret-0123456789-klmnopqrs",
    accessTtlSeconds: 900,
    refreshTtlSeconds: 604800,
    audience: "admin",
  });
  const service = new AuthService(admins, hasher, tokens);
  return { admins, hasher, tokens, service, controller: new AuthController(service) };
}

/** Adds the seeded admin (id 1, ADMIN_EMAIL / ADMIN_PASSWORD) to a stack. */
export async function seedAdmin(stack: ReturnType<typeof buildAuthStack>): Promise<void> {
  stack.admins.add({
    id: 1,
    email: ADMIN_EMAIL,
    password: await stack.hasher.hash(ADMIN_PASSWORD),
  });
}
