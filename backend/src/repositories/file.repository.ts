import type { PrismaClient } from "@prisma/client";

/** A stored file as kept in the `file` table (FILE-01 … FILE-04). */
export interface FileRecord {
  id: number;
  name: string;
  slug: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  detail: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewFileRecord {
  name: string;
  slug: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  detail: string | null;
}

export interface FileChanges {
  name?: string;
  slug?: string;
  detail?: string | null;
  /** Set only by a content replace (FR-71). */
  extension?: string;
  mimeType?: string;
  sizeBytes?: number;
}

/** Contract used by the file service. Services depend on this interface, never on Prisma. */
export interface FileRepository {
  findById(id: number): Promise<FileRecord | null>;
  findBySlug(slug: string): Promise<FileRecord | null>;
  /** Newest first (FR-58). */
  list(): Promise<FileRecord[]>;
  create(data: NewFileRecord): Promise<FileRecord>;
  update(id: number, data: FileChanges): Promise<FileRecord>;
  delete(id: number): Promise<void>;
}

/** Prisma implementation over the `file` table (model `StoredFile`). */
export class PrismaFileRepository implements FileRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: number): Promise<FileRecord | null> {
    const row = await this.prisma.storedFile.findUnique({ where: { id } });
    return row;
  }

  async findBySlug(slug: string): Promise<FileRecord | null> {
    const row = await this.prisma.storedFile.findUnique({ where: { slug } });
    return row;
  }

  async list(): Promise<FileRecord[]> {
    return this.prisma.storedFile.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
  }

  async create(data: NewFileRecord): Promise<FileRecord> {
    return this.prisma.storedFile.create({ data });
  }

  async update(id: number, data: FileChanges): Promise<FileRecord> {
    return this.prisma.storedFile.update({ where: { id }, data });
  }

  async delete(id: number): Promise<void> {
    await this.prisma.storedFile.deleteMany({ where: { id } });
  }
}
