import type { PrismaClient } from "@prisma/client";

/** A stored administrator. `password` is the bcrypt hash and never leaves the service layer. */
export interface AdminRecord {
  id: number;
  email: string;
  password: string;
}

/** Contract used by the service layer. Services depend on this interface, never on Prisma. */
export interface AdminRepository {
  findByEmail(email: string): Promise<AdminRecord | null>;
  findById(id: number): Promise<AdminRecord | null>;
}

/** Prisma implementation. The client is injected, so the repository is testable. */
export class PrismaAdminRepository implements AdminRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByEmail(email: string): Promise<AdminRecord | null> {
    return this.prisma.admin.findUnique({ where: { email } });
  }

  findById(id: number): Promise<AdminRecord | null> {
    return this.prisma.admin.findUnique({ where: { id } });
  }
}
