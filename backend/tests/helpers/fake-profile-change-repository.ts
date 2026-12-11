import type {
  NewProfileChange,
  ProfileChangeRecord,
  ProfileChangeRepository,
} from "../../src/repositories/profile-change.repository.js";

/** In-memory ProfileChangeRepository for tests. One pending change per user, like the unique index. */
export class FakeProfileChangeRepository implements ProfileChangeRepository {
  private readonly rows = new Map<number, ProfileChangeRecord>();
  private nextId = 1;

  all(): ProfileChangeRecord[] {
    return [...this.rows.values()];
  }

  findByUserId(userId: number): Promise<ProfileChangeRecord | null> {
    const row = this.rows.get(userId);
    return Promise.resolve(row ? { ...row } : null);
  }

  replace(data: NewProfileChange): Promise<ProfileChangeRecord> {
    const existing = this.rows.get(data.userId);
    const row: ProfileChangeRecord = {
      id: existing?.id ?? this.nextId++,
      userId: data.userId,
      username: data.username,
      email: data.email,
      passwordHash: data.passwordHash,
      codeHash: data.codeHash,
      attempts: 0,
      expiresAt: data.expiresAt,
    };
    this.rows.set(data.userId, row);
    return Promise.resolve({ ...row });
  }

  incrementAttempts(userId: number): Promise<ProfileChangeRecord> {
    const row = this.rows.get(userId);
    if (!row) return Promise.reject(new Error("no pending change for user " + String(userId)));
    row.attempts += 1;
    return Promise.resolve({ ...row });
  }

  delete(userId: number): Promise<void> {
    this.rows.delete(userId);
    return Promise.resolve();
  }
}
