import { AppError } from "../../src/errors/app-error.js";
import type {
  NewUser,
  UserChanges,
  UserRecord,
  UserRepository,
} from "../../src/repositories/user.repository.js";

/** In-memory UserRepository for tests. Enforces the same unique rules as the database. */
export class FakeUserRepository implements UserRepository {
  private readonly rows = new Map<number, UserRecord>();
  private nextId = 1;

  findById(id: number): Promise<UserRecord | null> {
    return Promise.resolve(this.rows.get(id) ?? null);
  }

  findByUsername(username: string): Promise<UserRecord | null> {
    return Promise.resolve(this.find((row) => row.username === username));
  }

  findByEmail(email: string): Promise<UserRecord | null> {
    return Promise.resolve(this.find((row) => row.email === email));
  }

  list(): Promise<UserRecord[]> {
    return Promise.resolve(
      [...this.rows.values()].map((row) => ({ ...row })).sort((a, b) => a.id - b.id),
    );
  }

  create(data: NewUser): Promise<UserRecord> {
    if (this.find((row) => row.username === data.username)) {
      return Promise.reject(new AppError(409, "USERNAME_TAKEN", "Username is already in use"));
    }
    if (this.find((row) => row.email === data.email)) {
      return Promise.reject(new AppError(409, "EMAIL_TAKEN", "Email is already in use"));
    }
    const row: UserRecord = {
      id: this.nextId++,
      username: data.username,
      email: data.email,
      password: data.passwordHash,
      active: data.active ?? false,
      isBanned: false,
    };
    this.rows.set(row.id, row);
    return Promise.resolve({ ...row });
  }

  setActive(id: number, active: boolean): Promise<UserRecord> {
    const row = this.rows.get(id);
    if (!row) return Promise.reject(new Error(`no user ${String(id)}`));
    row.active = active;
    return Promise.resolve({ ...row });
  }

  /** Test helper: sets the account state directly, as the admin ban endpoint will (US-36). */
  setState(id: number, state: { active?: boolean; isBanned?: boolean }): void {
    const row = this.rows.get(id);
    if (!row) throw new Error(`no user ${String(id)}`);
    if (state.active !== undefined) row.active = state.active;
    if (state.isBanned !== undefined) row.isBanned = state.isBanned;
  }

  update(id: number, data: UserChanges): Promise<UserRecord> {
    const row = this.rows.get(id);
    if (!row) return Promise.reject(new AppError(404, "NOT_FOUND", "User not found"));
    if (
      data.username !== undefined &&
      data.username !== row.username &&
      this.find((r) => r.username === data.username)
    ) {
      return Promise.reject(new AppError(409, "USERNAME_TAKEN", "Username is already in use"));
    }
    if (
      data.email !== undefined &&
      data.email !== row.email &&
      this.find((r) => r.email === data.email)
    ) {
      return Promise.reject(new AppError(409, "EMAIL_TAKEN", "Email is already in use"));
    }
    const { passwordHash, ...rest } = data;
    Object.assign(row, rest);
    if (passwordHash !== undefined) row.password = passwordHash;
    return Promise.resolve({ ...row });
  }

  delete(id: number): Promise<void> {
    this.rows.delete(id);
    return Promise.resolve();
  }

  /** Test helper: the stored rows, for assertions on the password hash. */
  all(): UserRecord[] {
    return [...this.rows.values()].map((row) => ({ ...row }));
  }

  private find(predicate: (row: UserRecord) => boolean): UserRecord | null {
    for (const row of this.rows.values()) {
      if (predicate(row)) return { ...row };
    }
    return null;
  }
}
