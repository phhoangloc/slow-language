import bcrypt from "bcryptjs";

/** Hashes and checks passwords. Services depend on this interface, not on bcrypt (DIP). */
export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}

/** bcrypt implementation. The default cost is 12 (NFR-08). */
export class BcryptPasswordHasher implements PasswordHasher {
  private readonly cost: number;

  constructor(cost = 12) {
    this.cost = cost;
  }

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.cost);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}

/**
 * bcrypt hash of a random string (cost 12). Compared against when the email is unknown, so an
 * unknown email takes as long as a wrong password (timing rule for FR-19 and FR-39).
 */
export const DUMMY_BCRYPT_HASH = "$2b$12$aXRQQlEFg9YhIVno45zxze3AomtFKMEcGIYN6.CYHNd3lQVbm9.4m";
