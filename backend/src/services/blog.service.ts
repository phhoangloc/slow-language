import { randomUUID } from "node:crypto";
import { AppError } from "../errors/app-error.js";
import type { BlogRecord, BlogRepository } from "../repositories/blog.repository.js";
import type { DictationRepository } from "../repositories/dictation.repository.js";
import type { FileStorage } from "./file-storage.js";
import { slugify } from "./file.service.js";

/** Folder under the file folder where blog images are kept; served at /file/blog/<name>. */
export const BLOG_FOLDER = "blog";

export interface CreateBlogInput {
  name: string;
  detail: string;
  category?: string | null;
  keyword?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  dictationId?: number | null;
}

/** The post as the API returns it (FR-100). */
export interface BlogView {
  id: number;
  name: string;
  slug: string;
  detail: string;
  category: string | null;
  keyword: string | null;
  description: string | null;
  imageUrl: string | null;
  dictation: { id: number; name: string; fileUrl: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Image types the blog accepts, found from the file's first bytes (UA-75). */
function imageExtensionOf(data: Buffer): "jpg" | "png" | "gif" | "webp" | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  if (
    data.length >= 8 &&
    data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "png";
  }
  const head = data.subarray(0, 6).toString("ascii");
  if (head === "GIF87a" || head === "GIF89a") return "gif";
  if (
    data.length >= 12 &&
    data.subarray(0, 4).toString("ascii") === "RIFF" &&
    data.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

function toView(row: BlogRecord): BlogView {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    detail: row.detail,
    category: row.category,
    keyword: row.keyword,
    description: row.description,
    imageUrl: row.imageUrl,
    dictation: row.dictation,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * slugify falls back to "file" for a name with no Latin letter or digit, so the name itself is
 * checked before the slug is made.
 */
function assertLatinName(name: string): void {
  if (!/[a-z0-9]/i.test(name.normalize("NFD"))) {
    throw new AppError(400, "BAD_REQUEST", "Name must contain a Latin letter or a digit");
  }
}

/** Blog rules: slug and duplicate check, linked dictation, image upload, list, edit and delete (BLOG-01 … BLOG-04). */
export class BlogService {
  constructor(
    private readonly blogs: BlogRepository,
    private readonly dictations: DictationRepository,
    private readonly images: FileStorage,
  ) {}

  /** Creates a post (FR-100). The slug comes from the name; a taken slug is 409. */
  async create(input: CreateBlogInput): Promise<BlogView> {
    assertLatinName(input.name);
    const slug = slugify(input.name);
    if (await this.blogs.findBySlug(slug)) {
      throw new AppError(409, "BLOG_NAME_TAKEN", "A blog post with this name already exists");
    }
    const dictationId = await this.checkDictation(input.dictationId ?? null);
    const row = await this.blogs.create({
      name: input.name,
      slug,
      detail: input.detail,
      category: input.category ?? null,
      keyword: input.keyword ?? null,
      description: input.description ?? null,
      imageUrl: input.imageUrl ?? null,
      dictationId,
    });
    return toView(row);
  }

  /** All posts, newest first (FR-104). */
  async list(): Promise<BlogView[]> {
    return (await this.blogs.findAll()).map(toView);
  }

  /** One post by id (FR-105). */
  async get(id: number): Promise<BlogView> {
    return toView(await this.requireBlog(id));
  }

  /** Changes a post. The slug stays as it was (UA-80) (FR-106). */
  async update(id: number, input: CreateBlogInput): Promise<BlogView> {
    await this.requireBlog(id);
    assertLatinName(input.name);
    const dictationId = await this.checkDictation(input.dictationId ?? null);
    const row = await this.blogs.update(id, {
      name: input.name,
      detail: input.detail,
      category: input.category ?? null,
      keyword: input.keyword ?? null,
      description: input.description ?? null,
      imageUrl: input.imageUrl ?? null,
      dictationId,
    });
    return toView(row);
  }

  /** Removes a post; its image files stay (UA-82) (FR-107). */
  async remove(id: number): Promise<{ id: number }> {
    await this.requireBlog(id);
    await this.blogs.delete(id);
    return { id };
  }

  /** Stores one image for a post and returns its URL (FR-101). Only JPEG, PNG, GIF and WebP pass. */
  async uploadImage(data: Buffer): Promise<{ url: string }> {
    const extension = imageExtensionOf(data);
    if (extension === null) {
      throw new AppError(400, "BAD_REQUEST", "File must be a JPEG, PNG, GIF or WebP image");
    }
    const name = `${randomUUID()}.${extension}`;
    await this.images.write(name, data);
    return { url: `/file/${BLOG_FOLDER}/${name}` };
  }

  private async requireBlog(id: number): Promise<BlogRecord> {
    const row = await this.blogs.findById(id);
    if (!row) throw new AppError(404, "BLOG_NOT_FOUND", "Blog post not found");
    return row;
  }

  /** A linked dictation must exist (404 DICTATION_NOT_FOUND); null means no dictation. */
  private async checkDictation(dictationId: number | null): Promise<number | null> {
    if (dictationId !== null && !(await this.dictations.findById(dictationId))) {
      throw new AppError(404, "DICTATION_NOT_FOUND", "Dictation not found");
    }
    return dictationId;
  }
}
