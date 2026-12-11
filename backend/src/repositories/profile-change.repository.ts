import type { PrismaClient } from "@prisma/client";

/** A pending profile change. `codeHash` is a bcrypt hash of the confirm code (UA-15). */
export interface ProfileChangeRecord {
  id: number;
  userId: number;
  username: string | null;
  email: string | null;
  /** Bcrypt hash of the new password, or null when the change does not include one (UA-20). */
  passwordHash: string | null;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
}

export interface NewProfileChange {
  userId: number;
  username: string | null;
  email: string | null;
  passwordHash: string | null;
  codeHash: string;
  expiresAt: Date;
}

/** Contract used by the profile service. Services depend on this interface, never on Prisma. */
export interface ProfileChangeRepository {
  findByUserId(userId: number): Promise<ProfileChangeRecord | null>;
  /** Stores the pending change, replacing any earlier one of the same user with attempts reset (UA-16). */
  replace(data: NewProfileChange): Promise<ProfileChangeRecord>;
  /** Counts one wrong code and returns the updated row. */
  incrementAttempts(userId: number): Promise<ProfileChangeRecord>;
  /** Removes the pending change of a user. Does nothing when there is none. */
  delete(userId: number): Promise<void>;
}

/** Prisma implementation. The table is `profile_change`, one row per user (FR-50). */
export class PrismaProfileChangeRepository implements ProfileChangeRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUserId(userId: number): Promise<ProfileChangeRecord | null> {
    const row = await this.prisma.profileChange.findUnique({ where: { userId } });
    return row ? toRecord(row) : null;
  }

  async replace(data: NewProfileChange): Promise<ProfileChangeRecord> {
    const row = await this.prisma.profileChange.upsert({
      where: { userId: data.userId },
      create: { ...data, attempts: 0 },
      update: { ...data, attempts: 0 },
    });
    return toRecord(row);
  }

  async incrementAttempts(userId: number): Promise<ProfileChangeRecord> {
    const row = await this.prisma.profileChange.update({
      where: { userId },
      data: { attempts: { increment: 1 } },
    });
    return toRecord(row);
  }

  async delete(userId: number): Promise<void> {
    await this.prisma.profileChange.deleteMany({ where: { userId } });
  }
}

function toRecord(row: {
  id: number;
  userId: number;
  username: string | null;
  email: string | null;
  passwordHash: string | null;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
}): ProfileChangeRecord {
  return {
    id: row.id,
    userId: row.userId,
    username: row.username,
    email: row.email,
    passwordHash: row.passwordHash,
    codeHash: row.codeHash,
    attempts: row.attempts,
    expiresAt: row.expiresAt,
  };
}
