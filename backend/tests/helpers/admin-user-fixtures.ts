import { AdminUserController } from "../../src/controllers/admin-user.controller.js";
import { createRequireAdmin } from "../../src/middlewares/require-admin.middleware.js";
import { ProfileController } from "../../src/controllers/profile.controller.js";
import { createRequireUser } from "../../src/middlewares/require-user.middleware.js";
import { ProfileService } from "../../src/services/profile.service.js";
import { BcryptPasswordHasher } from "../../src/services/password-hasher.js";
import { JwtTokenService } from "../../src/services/token.service.js";
import { FakeProfileChangeRepository } from "./fake-profile-change-repository.js";
import { buildUserStack } from "./user-fixtures.js";

/** Admin user stack: the user stack plus the admin guard, with tokens for the "admin" audience. */
export function buildAdminUserStack() {
  const base = buildUserStack();
  const adminTokens = new JwtTokenService({
    accessSecret: "test-access-secret-0123456789-abcdefghij",
    refreshSecret: "test-refresh-secret-0123456789-klmnopqrs",
    accessTtlSeconds: 900,
    refreshTtlSeconds: 604800,
    audience: "admin",
  });
  const profileChanges = new FakeProfileChangeRepository();
  return {
    ...base,
    adminTokens,
    requireAdmin: createRequireAdmin(adminTokens),
    adminController: new AdminUserController(base.service),
    profileChanges,
    profileController: new ProfileController(
      new ProfileService(base.users, profileChanges, new BcryptPasswordHasher(4), base.mailer),
    ),
    requireUser: createRequireUser(base.userTokens),
  };
}
