import type {
  BlogDictationRef,
  BlogRecord,
  BlogRepository,
  BlogUpdate,
  NewBlogRecord,
} from "../../src/repositories/blog.repository.js";
import { BlogService } from "../../src/services/blog.service.js";
import { FakeDictationRepository } from "./dictation-fixtures.js";
import { FakeFileStorage } from "./file-fixtures.js";

/** Blog image limit used by the route tests, in bytes (FR-101). */
export const BLOG_TEST_IMAGE_MAX_BYTES = 1024;

/** Smallest valid PNG header: enough for the type check (UA-75). */
export const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

/** An in-memory `blog` table; rows are kept by id, newest first on list. */
export class FakeBlogRepository implements BlogRepository {
  private readonly rows = new Map<number, BlogRecord>();
  private nextId = 1;

  /** The dictation table of the stack, so a post's dictation is found as the real join would find it. */
  constructor(private readonly dictations?: FakeDictationRepository) {}

  all(): BlogRecord[] {
    return [...this.rows.values()].map((r) => ({ ...r }));
  }

  findBySlug(slug: string): Promise<BlogRecord | null> {
    const row = [...this.rows.values()].find((r) => r.slug === slug);
    return Promise.resolve(row ? { ...row } : null);
  }

  findAll(): Promise<BlogRecord[]> {
    const rows = this.all();
    rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return Promise.resolve(rows);
  }

  findById(id: number): Promise<BlogRecord | null> {
    const row = this.rows.get(id);
    return Promise.resolve(row ? { ...row } : null);
  }

  create(data: NewBlogRecord): Promise<BlogRecord> {
    const now = new Date();
    const row: BlogRecord = {
      id: this.nextId++,
      ...data,
      dictation: this.dictationOf(data.dictationId),
      createdAt: now,
      updatedAt: now,
    };
    this.rows.set(row.id, row);
    return Promise.resolve({ ...row });
  }

  update(id: number, data: BlogUpdate): Promise<BlogRecord> {
    const current = this.rows.get(id);
    if (!current) return Promise.reject(new Error("missing " + String(id)));
    const row: BlogRecord = {
      ...current,
      ...data,
      dictation: this.dictationOf(data.dictationId),
      updatedAt: new Date(),
    };
    this.rows.set(id, row);
    return Promise.resolve({ ...row });
  }

  delete(id: number): Promise<void> {
    this.rows.delete(id);
    return Promise.resolve();
  }

  private dictationOf(dictationId: number | null): BlogDictationRef | null {
    const linked = this.dictations?.all().find((d) => d.id === dictationId);
    return linked ? { id: linked.id, name: linked.name, fileUrl: linked.fileUrl } : null;
  }
}

/** A blog service over fakes: blog table, dictation table and image folder. */
export function buildBlogStack() {
  const dictations = new FakeDictationRepository();
  const blogs = new FakeBlogRepository(dictations);
  const images = new FakeFileStorage();
  const service = new BlogService(blogs, dictations, images);
  return { blogs, dictations, images, service };
}
