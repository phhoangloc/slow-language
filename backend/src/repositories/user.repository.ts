import { Prisma, type PrismaClient } from "@prisma/client";
import { AppError } from "../errors/app-error.js";

/** A stored user. `password` is the bcrypt hash and must never leave the service layer. */
export interface UserRecord {
  id: number;
  username: string;
  email: string;
  password: string;
  active: boolean;
  isBanned: boolean;
}

/** Fields that may change. `passwordHash` is a bcrypt hash, stored in the `password` column (FR-48, FR-53). */
export interface UserChanges {
  username?: string;
  email?: string;
  active?: boolean;
  isBanned?: boolean;
  passwordHash?: string;
}

export interface NewUser {
  username: string;
  email: string;
  passwordHash: string;
  /** Defaults to false. Admin-created accounts pass true (UA-07). */
  active?: boolean;
}

/** Contract used by the service layer. Services depend on this interface, never on Prisma. */
export interface UserRepository {
  findById(id: number): Promise<UserRecord | null>;
  findByUsername(username: string): Promise<UserRecord | null>;
  findByEmail(email: string): Promise<UserRecord | null>;
  list(): Promise<UserRecord[]>;
  /** Creates an inactive account. Throws 409 USERNAME_TAKEN or EMAIL_TAKEN on a unique-index clash. */
  create(data: NewUser): Promise<UserRecord>;
  setActive(id: number, active: boolean): Promise<UserRecord>;
  /** Updates the given fields. 409 on a unique clash, 404 when the account does not exist. */
  update(id: number, data: UserChanges): Promise<UserRecord>;
  delete(id: number): Promise<void>;
}

/** Prisma implementation. The client is injected, so the repository is testable. */
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findById(id: number): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByUsername(username: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { username } });
  }

  findByEmail(email: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(data: NewUser): Promise<UserRecord> {
    try {
      return await this.prisma.user.create({
        data: {
          username: data.username,
          email: data.email,
          password: data.passwordHash,
          active: data.active ?? false,
        },
      });
    } catch (err) {
      // A concurrent registration can pass the service's pre-check; the unique index still catches it.
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        const target = JSON.stringify(err.meta?.target ?? "");
        throw target.includes("username")
          ? new AppError(409, "USERNAME_TAKEN", "Username is already in use")
          : new AppError(409, "EMAIL_TAKEN", "Email is already in use");
      }
      throw err;
    }
  }

  list(): Promise<UserRecord[]> {
    return this.prisma.user.findMany({ orderBy: { id: "asc" } });
  }

  setActive(id: number, active: boolean): Promise<UserRecord> {
    return this.prisma.user.update({ where: { id }, data: { active } });
  }

  async update(id: number, data: UserChanges): Promise<UserRecord> {
    try {
      const { passwordHash, ...rest } = data;
      return await this.prisma.user.update({
        where: { id },
        data: { ...rest, ...(passwordHash !== undefined ? { password: passwordHash } : {}) },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2025") throw new AppError(404, "NOT_FOUND", "User not found");
        if (err.code === "P2002") {
          const target = JSON.stringify(err.meta?.target ?? "");
          throw target.includes("username")
            ? new AppError(409, "USERNAME_TAKEN", "Username is already in use")
            : new AppError(409, "EMAIL_TAKEN", "Email is already in use");
        }
      }
      throw err;
    }
  }

  async delete(id: number): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }
}
