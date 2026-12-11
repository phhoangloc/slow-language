import { randomBytes, randomInt } from "node:crypto";
import { AppError } from "../errors/app-error.js";
import { logger } from "../config/logger.js";
import type { UserChanges, UserRepository } from "../repositories/user.repository.js";
import type { ActivationTokenService } from "./activation-token.service.js";
import type { Mailer } from "./mailer.service.js";
import { DUMMY_BCRYPT_HASH, type PasswordHasher } from "./password-hasher.js";
import type { GoogleTokenVerifier } from "./google-token-verifier.js";
import type { TokenService } from "./token.service.js";

const GOOGLE_USERNAME_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** Result of a Google login: signed in (existing account), or an activation mail was sent (new account). */
export type GoogleLoginOutcome =
  { kind: "signed-in"; result: LoginResult } | { kind: "activation-sent"; user: PublicUser };

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

/** The part of a user the API returns. Never includes the password. */
export interface PublicUser {
  id: number;
  username: string;
  email: string;
  active: boolean;
}

/** The account as the admin sees it (FR-46). */
export interface AdminUserView {
  id: number;
  username: string;
  email: string;
  active: boolean;
  isBanned: boolean;
}

export interface UserServiceConfig {
  /** Origin of the home site, for the activation link (FR-38). No trailing slash needed. */
  homePublicUrl: string;
}

export interface LoginResult {
  user: { id: number; username: string; email: string };
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResult {
  user: { id: number; username: string; email: string };
  accessToken: string;
}

/** Account rules for registration, activation, login and refresh (FR-36 … FR-38). */
export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly activationTokens: ActivationTokenService,
    private readonly mailer: Mailer,
    private readonly config: UserServiceConfig,
    private readonly userTokens: TokenService,
    private readonly googleVerifier: GoogleTokenVerifier,
  ) {}

  /** Creates an inactive account and sends the activation mail. Removes the account if the mail fails. */
  async register(input: RegisterInput): Promise<PublicUser> {
    await this.assertUnique(input.username, input.email);

    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.users.create({
      username: input.username,
      email: input.email,
      passwordHash,
    });

    await this.sendActivationMail(user);

    return { id: user.id, username: user.username, email: user.email, active: user.active };
  }

  /**
   * Logs in with a Google ID token (FR-42, UA-10). A new email creates an inactive account with a random
   * password and a generated username, and sends the activation mail. An existing account follows the
   * state rules of FR-39; the password is not checked.
   */
  async loginWithGoogle(idToken: string): Promise<GoogleLoginOutcome> {
    const identity = await this.googleVerifier.verify(idToken);
    if (!identity || !identity.emailVerified) {
      throw new AppError(
        401,
        "INVALID_GOOGLE_TOKEN",
        "The Google sign-in could not be verified. Try again.",
      );
    }

    const email = identity.email.trim().toLowerCase();
    const existing = await this.users.findByEmail(email);
    if (existing) {
      assertAccountCanLogIn(existing);
      return { kind: "signed-in", result: this.signedInResult(existing) };
    }

    const username = await this.generateGoogleUsername();
    const passwordHash = await this.hasher.hash(randomBytes(32).toString("base64url"));
    const user = await this.users.create({ username, email, passwordHash });
    await this.sendActivationMail(user);

    return {
      kind: "activation-sent",
      user: { id: user.id, username: user.username, email: user.email, active: user.active },
    };
  }

  /** Signs an account in: the same result as a password login (FR-39). */
  private signedInResult(user: { id: number; username: string; email: string }): LoginResult {
    const subject = { id: user.id, email: user.email };
    return {
      user: { id: user.id, username: user.username, email: user.email },
      accessToken: this.userTokens.signAccess(subject),
      refreshToken: this.userTokens.signRefresh(subject),
    };
  }

  /** Sends the activation link; removes the account when the mail cannot be sent (UA-09). */
  private async sendActivationMail(user: { id: number; email: string }): Promise<void> {
    const token = this.activationTokens.sign(user.id, user.email);
    const link = `${this.config.homePublicUrl.replace(/\/$/, "")}/activate?token=${encodeURIComponent(token)}`;

    try {
      await this.mailer.sendActivation(user.email, link);
    } catch {
      // UA-09: no account is left that can never be activated. Log only the id, never the token.
      logger.error("Activation email failed; account removed", { userId: user.id });
      await this.users.delete(user.id);
      throw new AppError(
        503,
        "SERVICE_UNAVAILABLE",
        "The activation email could not be sent. Try again later.",
      );
    }
  }

  /** `google` + 8 random lowercase letters or digits, unique (UA-10). */
  private async generateGoogleUsername(): Promise<string> {
    for (let attempt = 0; attempt < 5; attempt++) {
      let suffix = "";
      for (let i = 0; i < 8; i++)
        suffix += GOOGLE_USERNAME_ALPHABET.charAt(randomInt(GOOGLE_USERNAME_ALPHABET.length));
      const candidate = `google${suffix}`;
      if (!(await this.users.findByUsername(candidate))) return candidate;
    }
    throw new AppError(503, "SERVICE_UNAVAILABLE", "Could not create a username. Try again.");
  }

  /** Lists every account for the admin (FR-46). Passwords are never returned. */
  async listUsers(): Promise<AdminUserView[]> {
    const rows = await this.users.list();
    return rows.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      active: user.active,
      isBanned: user.isBanned,
    }));
  }

  /** Creates an account on an admin's behalf (FR-47). Active by default (UA-07); no mail is sent. */
  async createUserByAdmin(input: RegisterInput & { active?: boolean }): Promise<PublicUser> {
    await this.assertUnique(input.username, input.email);
    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.users.create({
      username: input.username,
      email: input.email,
      passwordHash,
      active: input.active ?? true,
    });
    return { id: user.id, username: user.username, email: user.email, active: user.active };
  }

  /** Changes an account for the admin (FR-48). 404 when it does not exist; 409 for a username or email used by another account. */
  async updateUserByAdmin(id: number, changes: UserChanges): Promise<AdminUserView> {
    const existing = await this.users.findById(id);
    if (!existing) throw new AppError(404, "NOT_FOUND", "User not found");
    if (changes.username !== undefined && changes.username !== existing.username) {
      if (await this.users.findByUsername(changes.username)) {
        throw new AppError(409, "USERNAME_TAKEN", "Username is already in use");
      }
    }
    if (changes.email !== undefined && changes.email !== existing.email) {
      if (await this.users.findByEmail(changes.email)) {
        throw new AppError(409, "EMAIL_TAKEN", "Email is already in use");
      }
    }
    const user = await this.users.update(id, changes);
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      active: user.active,
      isBanned: user.isBanned,
    };
  }

  /** Throws 409 when the username or the email is already used (FR-36, FR-47). */
  private async assertUnique(username: string, email: string): Promise<void> {
    if (await this.users.findByUsername(username)) {
      throw new AppError(409, "USERNAME_TAKEN", "Username is already in use");
    }
    if (await this.users.findByEmail(email)) {
      throw new AppError(409, "EMAIL_TAKEN", "Email is already in use");
    }
  }

  /** Sets `active = true` for the account in a valid activation token. Idempotent (FR-37). */
  async activate(token: string): Promise<{ id: number; active: true }> {
    const invalid = () =>
      new AppError(
        400,
        "INVALID_ACTIVATION_TOKEN",
        "The activation link is invalid or has expired",
      );

    const claims = this.activationTokens.verify(token);
    if (!claims) throw invalid();

    const user = await this.users.findById(claims.id);
    // A token for an account whose email has since changed is no longer valid.
    if (!user || user.email !== claims.email) throw invalid();

    const updated = user.active ? user : await this.users.setActive(user.id, true);
    return { id: updated.id, active: true };
  }

  /**
   * Checks the password first, then the account state (FR-39). An unknown email and a wrong password
   * give the same error; the state errors appear only after the password is right.
   */
  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.users.findByEmail(email);
    const passwordOk = await this.hasher.compare(password, user?.password ?? DUMMY_BCRYPT_HASH);
    if (!user || !passwordOk) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
    }
    assertAccountCanLogIn(user);

    const subject = { id: user.id, email: user.email };
    return {
      user: { id: user.id, username: user.username, email: user.email },
      accessToken: this.userTokens.signAccess(subject),
      refreshToken: this.userTokens.signRefresh(subject),
    };
  }

  /** Issues a new access token for a valid refresh token of an account that may still log in (FR-40). */
  async refresh(refreshToken: string | undefined): Promise<RefreshResult> {
    const invalid = () =>
      new AppError(401, "INVALID_REFRESH_TOKEN", "Session expired. Sign in again.");
    if (!refreshToken) throw invalid();

    const claims = this.userTokens.verifyRefresh(refreshToken);
    if (!claims) throw invalid();

    const user = await this.users.findById(claims.id);
    if (!user || user.email !== claims.email) throw invalid();
    assertAccountCanLogIn(user);

    const subject = { id: user.id, email: user.email };
    return {
      user: { id: user.id, username: user.username, email: user.email },
      accessToken: this.userTokens.signAccess(subject),
    };
  }
}

/** Throws the state errors of FR-39 and FR-40: inactive accounts and banned accounts cannot log in. */
export function assertAccountCanLogIn(user: { active: boolean; isBanned: boolean }): void {
  if (user.isBanned) throw new AppError(403, "ACCOUNT_BANNED", "This account cannot log in.");
  if (!user.active) {
    throw new AppError(
      403,
      "ACCOUNT_NOT_ACTIVE",
      "Confirm your email first. Check your inbox for the activation link.",
    );
  }
}
