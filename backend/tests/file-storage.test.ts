import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DiskFileStorage } from "../src/services/file-storage.js";

describe("DiskFileStorage (FILE-01, FR-61)", () => {
  let folder: string;
  let storage: DiskFileStorage;

  beforeEach(async () => {
    folder = await mkdtemp(path.join(tmpdir(), "file-storage-"));
    storage = new DiskFileStorage(path.join(folder, "upload"));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  it("writes a file, creating the folder when it is missing", async () => {
    await storage.write("hinh-anh.png", Buffer.from("png-bytes"));

    const bytes = await readFile(path.join(folder, "upload", "hinh-anh.png"));
    expect(bytes.toString()).toBe("png-bytes");
  });

  it("renames a stored file", async () => {
    await storage.write("cu.pdf", Buffer.from("pdf"));

    await storage.rename("cu.pdf", "moi.pdf");

    await expect(stat(path.join(folder, "upload", "moi.pdf"))).resolves.toBeDefined();
    await expect(stat(path.join(folder, "upload", "cu.pdf"))).rejects.toThrow();
  });

  it("removes a stored file, and a missing file is not an error", async () => {
    await storage.write("xoa.txt", Buffer.from("x"));

    await storage.remove("xoa.txt");
    await expect(storage.remove("xoa.txt")).resolves.toBeUndefined();

    await expect(stat(path.join(folder, "upload", "xoa.txt"))).rejects.toThrow();
  });

  it("refuses names that contain a path separator or '..'", async () => {
    await expect(storage.write("../escape.txt", Buffer.from("x"))).rejects.toThrow(
      "Invalid stored file name",
    );
    await expect(storage.remove("sub/file.txt")).rejects.toThrow("Invalid stored file name");
  });
});
