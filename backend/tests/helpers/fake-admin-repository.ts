import type { AdminRecord, AdminRepository } from "../../src/repositories/admin.repository.js";

/** In-memory AdminRepository for tests. No database needed. */
export class FakeAdminRepository implements AdminRepository {
  private readonly rows = new Map<number, AdminRecord>();

  /** Test helper: adds an admin with an already-hashed password. */
  add(row: AdminRecord): void {
    this.rows.set(row.id, { ...row });
  }

  remove(id: number): void {
    this.rows.delete(id);
  }

  findByEmail(email: string): Promise<AdminRecord | null> {
    return Promise.resolve(this.find((row) => row.email === email));
  }

  findById(id: number): Promise<AdminRecord | null> {
    const row = this.rows.get(id);
    return Promise.resolve(row ? { ...row } : null);
  }

  private find(predicate: (row: AdminRecord) => boolean): AdminRecord | null {
    for (const row of this.rows.values()) {
      if (predicate(row)) return { ...row };
    }
    return null;
  }
}
