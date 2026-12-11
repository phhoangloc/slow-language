import { UserController } from "../../src/controllers/user.controller.js";
import { JwtActivationTokenService } from "../../src/services/activation-token.service.js";
import { BcryptPasswordHasher } from "../../src/services/password-hasher.js";
import { UserService } from "../../src/services/user.service.js";
import { createUserTokenService } from "../../src/services/user-token.service.js";
import { FakeGoogleVerifier } from "./fake-google-verifier.js";
import { FakeMailer } from "./fake-mailer.js";
import { FakeUserRepository } from "./fake-user-repository.js";

export const ACTIVATION_SECRET = "test-activation-secret-0123456789-tuvwxyz";

/**
 * Builds the user stack with fakes for the database and the mail server.
 * bcrypt cost 4 keeps the tests fast; production uses the default cost.
 */
export function buildUserStack() {
  const users = new FakeUserRepository();
  const mailer = new FakeMailer();
  const activationTokens = new JwtActivationTokenService({
    secret: ACTIVATION_SECRET,
    ttlSeconds: 86400,
  });
  const userTokens = createUserTokenService({
    accessSecret: "test-access-secret-0123456789-abcdefghij",
    refreshSecret: "test-refresh-secret-0123456789-klmnopqrs",
    accessTtlSeconds: 900,
    refreshTtlSeconds: 604800,
  });
  const hasher = new BcryptPasswordHasher(4);
  const googleVerifier = new FakeGoogleVerifier();
  const service = new UserService(
    users,
    hasher,
    activationTokens,
    mailer,
    {
      homePublicUrl: "http://localhost:3000",
    },
    userTokens,
    googleVerifier,
  );
  return {
    users,
    mailer,
    googleVerifier,
    activationTokens,
    userTokens,
    service,
    controller: new UserController(service),
  };
}
