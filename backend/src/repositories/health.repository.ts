import type { PrismaClient } from "@prisma/client";

/** Contract used by the service layer. Services depend on this interface, never on Prisma. */
export interface HealthRepository {
  /** Returns true when the database answers a trivial query. */
  ping(): Promise<boolean>;
}

/** Prisma implementation. The client is injected, so the repository is testable and not a singleton itself. */
export class PrismaHealthRepository implements HealthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async ping(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
