import { AppError } from "../errors/app-error.js";
import type { FileChanges, FileRecord, FileRepository } from "../repositories/file.repository.js";
import type { FileStorage } from "./file-storage.js";

/** Extensions an admin may upload (UA-22). SVG is excluded because it can run scripts. */
export const ALLOWED_EXTENSIONS: readonly string[] = [
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "pdf",
  "txt",
  "md",
  "csv",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "zip",
  "mp3",
];

/** Extensions shown as an image preview in the CMS list (FR-65). */
export const IMAGE_EXTENSIONS: readonly string[] = ["png", "jpg", "jpeg", "gif", "webp"];

const SLUG_MAX_LENGTH = 100;

/**
 * Slug rule (UA-21): strip accents, map đ/Đ to d, lowercase, turn every run of characters other
 * than a-z0-9 into "-", trim "-" from both ends, cut to 100 characters. An empty result is "file".
 */
export function slugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/g, "");
  return slug.length > 0 ? slug : "file";
}

/** The extension in lower case, without the dot; empty when the name has none. */
export function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : "";
}

/** The file name without its extension, used as the default display name (FR-57). */
export function baseNameOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(0, dot) : fileName;
}

/** Name of the stored file on disk, from its slug and extension (UA-21, FR-62). */
export function storedNameOf(slug: string, extension: string): string {
  return `${slug}.${extension}`;
}

/** The file as the API returns it (file-requirement.md §6.3). */
export interface FileView {
  id: number;
  name: string;
  slug: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  detail: string | null;
  url: string;
  isImage: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** An uploaded file as received from the request. */
export interface UploadedFile {
  originalName: string;
  mimeType: string;
  buffer: Buffer;
}

export interface CreateFileInput {
  name?: string;
  detail?: string;
}

export interface FileServiceOptions {
  /** Largest accepted file in bytes (UA-24, FILE_MAX_BYTES). */
  maxBytes: number;
}

/** Admin rules for files (FILE-01 … FILE-04). The routes call this service; it knows no HTTP. */
export class FileService {
  constructor(
    private readonly files: FileRepository,
    private readonly storage: FileStorage,
    private readonly options: FileServiceOptions,
  ) {}

  /** Stores an uploaded file and its row (FR-57). */
  async create(upload: UploadedFile, input: CreateFileInput): Promise<FileView> {
    const extension = extensionOf(upload.originalName);
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      throw new AppError(400, "BAD_REQUEST", "File type is not allowed");
    }
    if (upload.buffer.length > this.options.maxBytes) {
      throw new AppError(413, "FILE_TOO_LARGE", "File is larger than the allowed size");
    }

    const name = input.name ?? baseNameOf(upload.originalName);
    const slug = slugify(name);
    await this.assertSlugFree(slug);

    await this.storage.write(storedNameOf(slug, extension), upload.buffer);
    try {
      const row = await this.files.create({
        name,
        slug,
        extension,
        mimeType: upload.mimeType,
        sizeBytes: upload.buffer.length,
        detail: input.detail ?? null,
      });
      return toView(row);
    } catch (err) {
      // The row was not saved, so the stored bytes must not stay behind.
      await this.storage.remove(storedNameOf(slug, extension));
      throw err;
    }
  }

  /** Every file, newest first (FR-58). */
  async list(): Promise<FileView[]> {
    return (await this.files.list()).map(toView);
  }

  /** One file (FR-59). */
  async get(id: number): Promise<FileView> {
    return toView(await this.loadFile(id));
  }

  /**
   * Renames and/or edits the detail (FR-60). A new name renames the stored file, so the public
   * URL follows the name (UA-25).
   */
  async update(
    id: number,
    changes: FileChanges & { name?: string; detail?: string | null },
  ): Promise<FileView> {
    const current = await this.loadFile(id);
    const patch: FileChanges = {};

    if (changes.name !== undefined && changes.name !== current.name) {
      const slug = slugify(changes.name);
      if (slug !== current.slug) {
        const taken = await this.files.findBySlug(slug);
        if (taken && taken.id !== id) {
          throw new AppError(409, "FILE_NAME_TAKEN", "A file with this name already exists");
        }
        await this.storage.rename(
          storedNameOf(current.slug, current.extension),
          storedNameOf(slug, current.extension),
        );
        patch.slug = slug;
      }
      patch.name = changes.name;
    }
    if (changes.detail !== undefined) patch.detail = changes.detail;

    if (Object.keys(patch).length === 0) return toView(current);
    try {
      return toView(await this.files.update(id, patch));
    } catch (err) {
      // Put the stored file back under its old name when the row could not be changed.
      if (patch.slug !== undefined) {
        await this.storage.rename(
          storedNameOf(patch.slug, current.extension),
          storedNameOf(current.slug, current.extension),
        );
      }
      throw err;
    }
  }

  /**
   * Replaces the stored bytes of one file (FR-71). The id, name and detail stay, and so does the
   * slug, so the stored name changes only with the extension (UA-29). The new bytes are written
   * first; if the row cannot be saved, the previous bytes are written back.
   */
  async replaceContent(id: number, upload: UploadedFile): Promise<FileView> {
    const current = await this.loadFile(id);
    const extension = extensionOf(upload.originalName);
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      throw new AppError(400, "BAD_REQUEST", "File type is not allowed");
    }
    if (upload.buffer.length > this.options.maxBytes) {
      throw new AppError(413, "FILE_TOO_LARGE", "File is larger than the allowed size");
    }

    const oldName = storedNameOf(current.slug, current.extension);
    const newName = storedNameOf(current.slug, extension);
    const previous = await this.storage.read(oldName).catch(() => null);

    await this.storage.write(newName, upload.buffer);
    try {
      const row = await this.files.update(id, {
        extension,
        mimeType: upload.mimeType,
        sizeBytes: upload.buffer.length,
      });
      if (oldName !== newName) await this.storage.remove(oldName);
      return toView(row);
    } catch (err) {
      if (oldName === newName && previous) {
        await this.storage.write(oldName, previous);
      } else {
        await this.storage.remove(newName);
      }
      throw err;
    }
  }

  /** Removes the row and the stored file (FR-61). A stored file that is already gone is fine. */
  async remove(id: number): Promise<{ id: number }> {
    const current = await this.loadFile(id);
    await this.files.delete(id);
    await this.storage.remove(storedNameOf(current.slug, current.extension));
    return { id };
  }

  private async loadFile(id: number): Promise<FileRecord> {
    const row = await this.files.findById(id);
    if (!row) throw new AppError(404, "FILE_NOT_FOUND", "File not found");
    return row;
  }

  private async assertSlugFree(slug: string): Promise<void> {
    if (await this.files.findBySlug(slug)) {
      throw new AppError(409, "FILE_NAME_TAKEN", "A file with this name already exists");
    }
  }
}

function toView(row: FileRecord): FileView {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    extension: row.extension,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    detail: row.detail,
    url: `/file/${storedNameOf(row.slug, row.extension)}`,
    isImage: IMAGE_EXTENSIONS.includes(row.extension),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
