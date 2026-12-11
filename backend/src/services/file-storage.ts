import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Disk access for uploaded files (FILE-01). The service depends on this interface, so tests can
 * replace the disk with memory. Paths are file names only; the folder is fixed by the implementation.
 */
export interface FileStorage {
  /** Writes the bytes under `name`, replacing any file with the same name. */
  write(name: string, data: Buffer): Promise<void>;
  /** Reads the bytes stored under `name`. Throws when it is missing. */
  read(name: string): Promise<Buffer>;
  /** Renames a stored file. Throws when `from` is missing. */
  rename(from: string, to: string): Promise<void>;
  /** Removes a stored file. A missing file is not an error (FR-61). */
  remove(name: string): Promise<void>;
}

/** Stores files in one folder on disk, usually `backend/public/file` (FR-57, UA-20). */
export class DiskFileStorage implements FileStorage {
  constructor(private readonly folder: string) {}

  async write(name: string, data: Buffer): Promise<void> {
    await mkdir(this.folder, { recursive: true });
    await writeFile(this.pathOf(name), data);
  }

  async read(name: string): Promise<Buffer> {
    return readFile(this.pathOf(name));
  }

  async rename(from: string, to: string): Promise<void> {
    await rename(this.pathOf(from), this.pathOf(to));
  }

  async remove(name: string): Promise<void> {
    await rm(this.pathOf(name), { force: true });
  }

  /** Absolute path of a stored name. Names containing a separator are refused. */
  private pathOf(name: string): string {
    if (name.includes("/") || name.includes("\\") || name.includes("..")) {
      throw new Error(`Invalid stored file name: ${name}`);
    }
    return path.join(this.folder, name);
  }
}
