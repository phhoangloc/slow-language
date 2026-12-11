import os from "node:os";
import path from "node:path";
import { AdminFileController } from "../../src/controllers/admin-file.controller.js";
import type {
  FileChanges,
  FileRecord,
  FileRepository,
  NewFileRecord,
} from "../../src/repositories/file.repository.js";
import { FileService } from "../../src/services/file.service.js";
import type { FileStorage } from "../../src/services/file-storage.js";

/** Upload limit used by the tests (1 MB). */
export const FILE_TEST_MAX_BYTES = 1024 * 1024;

/** Folder served at /file in tests that build the app. The static test creates its own folder. */
export const FILE_TEST_FOLDER = path.join(os.tmpdir(), "slow-english-file-tests-unused");

/** In-memory `file` table. `failCreate` makes the next create throw, to test the rollback. */
export class FakeFileRepository implements FileRepository {
  private readonly rows = new Map<number, FileRecord>();
  private nextId = 1;
  failCreate = false;
  /** Makes the next update throw, to test the rename rollback. */
  failUpdate = false;

  all(): FileRecord[] {
    return [...this.rows.values()];
  }

  findById(id: number): Promise<FileRecord | null> {
    const row = this.rows.get(id);
    return Promise.resolve(row ? { ...row } : null);
  }

  findBySlug(slug: string): Promise<FileRecord | null> {
    const row = [...this.rows.values()].find((r) => r.slug === slug);
    return Promise.resolve(row ? { ...row } : null);
  }

  list(): Promise<FileRecord[]> {
    const rows = [...this.rows.values()].map((r) => ({ ...r }));
    rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return Promise.resolve(rows);
  }

  create(data: NewFileRecord): Promise<FileRecord> {
    if (this.failCreate) {
      this.failCreate = false;
      return Promise.reject(new Error("database write failed"));
    }
    const now = new Date(Date.now() + this.nextId);
    const row: FileRecord = { id: this.nextId++, ...data, createdAt: now, updatedAt: now };
    this.rows.set(row.id, row);
    return Promise.resolve({ ...row });
  }

  update(id: number, data: FileChanges): Promise<FileRecord> {
    if (this.failUpdate) {
      this.failUpdate = false;
      return Promise.reject(new Error("database write failed"));
    }
    const row = this.rows.get(id);
    if (!row) return Promise.reject(new Error("no row " + String(id)));
    Object.assign(row, data, { updatedAt: new Date() });
    return Promise.resolve({ ...row });
  }

  delete(id: number): Promise<void> {
    this.rows.delete(id);
    return Promise.resolve();
  }
}

/** In-memory upload folder: file name → bytes. */
export class FakeFileStorage implements FileStorage {
  readonly stored = new Map<string, Buffer>();

  write(name: string, data: Buffer): Promise<void> {
    this.stored.set(name, data);
    return Promise.resolve();
  }

  read(name: string): Promise<Buffer> {
    const data = this.stored.get(name);
    if (!data) return Promise.reject(new Error("missing " + name));
    return Promise.resolve(data);
  }

  rename(from: string, to: string): Promise<void> {
    const data = this.stored.get(from);
    if (!data) return Promise.reject(new Error("missing " + from));
    this.stored.delete(from);
    this.stored.set(to, data);
    return Promise.resolve();
  }

  remove(name: string): Promise<void> {
    this.stored.delete(name);
    return Promise.resolve();
  }
}

/** Admin file stack for route and service tests. */
export function buildFileStack() {
  const files = new FakeFileRepository();
  const storage = new FakeFileStorage();
  const service = new FileService(files, storage, { maxBytes: FILE_TEST_MAX_BYTES });
  return { files, storage, service, controller: new AdminFileController(service) };
}
