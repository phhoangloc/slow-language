import type { PrismaClient } from "@prisma/client";

/** The dictation a post links to, as the post view needs it (BLOG-01). */
export interface BlogDictationRef {
  id: number;
  name: string;
  fileUrl: string;
}

/** A blog post as kept in the `blog` table, with its linked dictation if any (BLOG-01). */
export interface BlogRecord {
  id: number;
  name: string;
  slug: string;
  detail: string;
  imageUrl: string | null;
  dictationId: number | null;
  dictation: BlogDictationRef | null;
  category: string | null;
  keyword: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewBlogRecord {
  name: string;
  slug: string;
  detail: string;
  imageUrl: string | null;
  dictationId: number | null;
  category: string | null;
  keyword: string | null;
  description: string | null;
}

/** The columns an edit may change. The slug is set on create and never changes (UA-80). */
export type BlogUpdate = Omit<NewBlogRecord, "slug">;

/** Contract used by the blog service. Services depend on this interface, never on Prisma. */
export interface BlogRepository {
  findBySlug(slug: string): Promise<BlogRecord | null>;
  /** Newest first (FR-104). */
  findAll(): Promise<BlogRecord[]>;
  findById(id: number): Promise<BlogRecord | null>;
  create(data: NewBlogRecord): Promise<BlogRecord>;
  update(id: number, data: BlogUpdate): Promise<BlogRecord>;
  /** Removes the row only; image files stay (UA-82). */
  delete(id: number): Promise<void>;
}

const withDictation = {
  dictation: { select: { id: true, name: true, fileUrl: true } },
} as const;

/** Prisma implementation over the `blog` table (model `Blog`). */
export class PrismaBlogRepository implements BlogRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBySlug(slug: string): Promise<BlogRecord | null> {
    return this.prisma.blog.findUnique({ where: { slug }, include: withDictation });
  }

  async findAll(): Promise<BlogRecord[]> {
    return this.prisma.blog.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: withDictation,
    });
  }

  async findById(id: number): Promise<BlogRecord | null> {
    return this.prisma.blog.findUnique({ where: { id }, include: withDictation });
  }

  async create(data: NewBlogRecord): Promise<BlogRecord> {
    return this.prisma.blog.create({ data, include: withDictation });
  }

  async update(id: number, data: BlogUpdate): Promise<BlogRecord> {
    return this.prisma.blog.update({ where: { id }, data, include: withDictation });
  }

  async delete(id: number): Promise<void> {
    await this.prisma.blog.delete({ where: { id } });
  }
}
