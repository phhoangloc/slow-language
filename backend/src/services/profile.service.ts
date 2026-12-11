import { randomInt } from "node:crypto";
import { AppError } from "../errors/app-error.js";
import { logger } from "../config/logger.js";
import type { ProfileChangeRepository } from "../repositories/profile-change.repository.js";
import type { UserChanges, UserRecord, UserRepository } from "../repositories/user.repository.js";
import type { Mailer } from "./mailer.service.js";
import type { PasswordHasher } from "./password-hasher.js";
import { assertAccountCanLogIn } from "./user.service.js";

/** A confirm code is valid for 15 minutes (UA-14). */
export const PROFILE_CODE_TTL_SECONDS = 900;
/** After this many wrong codes the pending change is deleted (UA-17). */
export const PROFILE_MAX_ATTEMPTS = 5;

/** The profile the signed-in user sees (FR-51). Never includes the password. */
export interface ProfileView {
  id: number;
  username: string;
  email: string;
  active: boolean;
}

/** The fields a user may change (FR-52). At least one is needed. `password` is the new plain password. */
export interface ProfileChangeInput {
  username?: string;
  email?: string;
  password?: string;
}

/** Own-profile rules (USER-07): view, request a change with a code to the current email, confirm. */
export class ProfileService {
  constructor(
    private readonly users: UserRepository,
    private readonly changes: ProfileChangeRepository,
    private readonly hasher: PasswordHasher,
    private readonly mailer: Mailer,
    private readonly newCode: () => string = generateCode,
  ) {}

  /** Returns the signed-in account (FR-51). */
  async getProfile(userId: number): Promise<ProfileView> {
    return toView(await this.loadAccount(userId));
  }

  /**
   * Starts a change (FR-52). The code goes to the current email; a new request replaces the
   * pending one (UA-16). Values that equal the current ones are not a change.
   */
  async requestChange(
    userId: number,
    input: ProfileChangeInput,
  ): Promise<{ expiresInSeconds: number }> {
    const user = await this.loadAccount(userId);

    const username =
      input.username !== undefined && input.username !== user.username ? input.username : null;
    const email = input.email !== undefined && input.email !== user.email ? input.email : null;
    // A new password equal to the current one is not a change (UA-20).
    const passwordHash =
      input.password !== undefined && !(await this.hasher.compare(input.password, user.password))
        ? await this.hasher.hash(input.password)
        : null;
    if (username === null && email === null && passwordHash === null) {
      throw new AppError(400, "BAD_REQUEST", "Nothing to change");
    }
    await this.assertFree(userId, username, email);

    const code = this.newCode();
    await this.changes.replace({
      userId,
      username,
      email,
      passwordHash,
      codeHash: await this.hasher.hash(code),
      expiresAt: new Date(Date.now() + PROFILE_CODE_TTL_SECONDS * 1000),
    });

    try {
      await this.mailer.sendProfileCode(user.email, code);
    } catch {
      // Nothing may wait for a code that was never sent. Log only the id, never the code.
      logger.error("Profile code mail failed; pending change removed", { userId });
      await this.changes.delete(userId);
      throw new AppError(
        503,
        "SERVICE_UNAVAILABLE",
        "The code could not be sent. Try again later.",
      );
    }

    return { expiresInSeconds: PROFILE_CODE_TTL_SECONDS };
  }

  /**
   * Applies the pending change when the code is right (FR-53). A wrong, expired or missing code gives
   * INVALID_CONFIRM_CODE; the fifth wrong code deletes the pending change.
   */
  async confirmChange(userId: number, code: string): Promise<ProfileView> {
    await this.loadAccount(userId);
    const pending = await this.changes.findByUserId(userId);
    if (!pending) throw invalidCode();

    if (pending.expiresAt.getTime() <= Date.now()) {
      await this.changes.delete(userId);
      throw invalidCode();
    }

    if (!(await this.hasher.compare(code, pending.codeHash))) {
      const after = await this.changes.incrementAttempts(userId);
      if (after.attempts >= PROFILE_MAX_ATTEMPTS) await this.changes.delete(userId);
      throw invalidCode();
    }

    const changes: UserChanges = {};
    if (pending.username !== null) changes.username = pending.username;
    if (pending.email !== null) changes.email = pending.email;
    if (pending.passwordHash !== null) changes.passwordHash = pending.passwordHash;

    try {
      const updated = await this.users.update(userId, changes);
      await this.changes.delete(userId);
      return toView(updated);
    } catch (err) {
      // The value was taken by another account after the request. The change cannot be applied.
      if (
        err instanceof AppError &&
        (err.code === "USERNAME_TAKEN" || err.code === "EMAIL_TAKEN")
      ) {
        await this.changes.delete(userId);
      }
      throw err;
    }
  }

  /** Loads the signed-in account and applies the state rules of FR-39 and FR-40. */
  private async loadAccount(userId: number): Promise<UserRecord> {
    const user = await this.users.findById(userId);
    if (!user) throw new AppError(401, "UNAUTHORIZED", "Sign in to continue");
    assertAccountCanLogIn(user);
    return user;
  }

  /** 409 when a requested username or email belongs to another account (FR-52). */
  private async assertFree(
    userId: number,
    username: string | null,
    email: string | null,
  ): Promise<void> {
    if (username !== null) {
      const taken = await this.users.findByUsername(username);
      if (taken && taken.id !== userId) {
        throw new AppError(409, "USERNAME_TAKEN", "Username is already in use");
      }
    }
    if (email !== null) {
      const taken = await this.users.findByEmail(email);
      if (taken && taken.id !== userId) {
        throw new AppError(409, "EMAIL_TAKEN", "Email is already in use");
      }
    }
  }
}

function toView(user: UserRecord): ProfileView {
  return { id: user.id, username: user.username, email: user.email, active: user.active };
}

function invalidCode(): AppError {
  return new AppError(400, "INVALID_CONFIRM_CODE", "The code is not valid or has expired");
}

/** A random 6-digit code, zero-padded (UA-15). */
export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}
