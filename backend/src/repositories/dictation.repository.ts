import type { PrismaClient } from "@prisma/client";

/** A dictation as kept in the `dictation` table (DICTATION-01). */
export interface DictationRecord {
  id: number;
  name: string;
  slug: string;
  fileUrl: string;
  imageUrl: string | null;
  subtitle: string;
  createdAt: Date;
  updatedAt: Date;
}

/** The columns an admin may change on an existing dictation (FR-84). */
export interface DictationUpdate {
  name?: string;
  subtitle?: string;
}

export interface NewDictationRecord {
  name: string;
  slug: string;
  fileUrl: string;
  imageUrl: string | null;
  subtitle: string;
}

/** Contract used by the dictation service. Services depend on this interface, never on Prisma. */
export interface DictationRepository {
  findBySlug(slug: string): Promise<DictationRecord | null>;
  /** Newest first (FR-79). */
  findAll(): Promise<DictationRecord[]>;
  findById(id: number): Promise<DictationRecord | null>;
  /** Changes the name and/or the subtitle only; slug and fileUrl never change (UA-49). */
  /** Removes the row (FR-87). */
  delete(id: number): Promise<void>;
  update(id: number, data: DictationUpdate): Promise<DictationRecord>;
  create(data: NewDictationRecord): Promise<DictationRecord>;
}

/** Prisma implementation over the `dictation` table (model `Dictation`). */
export class PrismaDictationRepository implements DictationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBySlug(slug: string): Promise<DictationRecord | null> {
    return this.prisma.dictation.findUnique({ where: { slug } });
  }

  async findAll(): Promise<DictationRecord[]> {
    return this.prisma.dictation.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
  }

  async findById(id: number): Promise<DictationRecord | null> {
    return this.prisma.dictation.findUnique({ where: { id } });
  }

  async delete(id: number): Promise<void> {
    await this.prisma.dictation.delete({ where: { id } });
  }

  async update(id: number, data: DictationUpdate): Promise<DictationRecord> {
    return this.prisma.dictation.update({ where: { id }, data });
  }

  async create(data: NewDictationRecord): Promise<DictationRecord> {
    return this.prisma.dictation.create({ data });
  }
}
