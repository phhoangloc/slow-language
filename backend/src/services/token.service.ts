import jwt from "jsonwebtoken";

/** The account a token is issued for. */
export interface TokenSubject {
  id: number;
  email: string;
}

/** The account read back from a verified token. */
export type VerifiedSubject = TokenSubject;

/** Issues and verifies access and refresh tokens. Services depend on this interface only. */
export interface TokenService {
  signAccess(subject: TokenSubject): string;
  signRefresh(subject: TokenSubject): string;
  /** Returns the subject, or null when the token is invalid, expired or not an access token. */
  verifyAccess(token: string): VerifiedSubject | null;
  /** Returns the subject, or null when the token is invalid, expired or not a refresh token. */
  verifyRefresh(token: string): VerifiedSubject | null;
}

export interface JwtTokenOptions {
  accessSecret: string;
  refreshSecret: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
  /**
   * Audience of the tokens (for example "admin" or "user"). A token issued for one audience is
   * refused by the other, so an admin token cannot pass as a user token, even with the same secret.
   */
  audience: string;
}

type TokenType = "access" | "refresh";

/** HS256 JWT implementation. The payload carries `sub` (account id), `email`, `type` and `aud`. */
export class JwtTokenService implements TokenService {
  private readonly options: JwtTokenOptions;

  constructor(options: JwtTokenOptions) {
    this.options = options;
  }

  signAccess(subject: TokenSubject): string {
    return this.sign(subject, "access", this.options.accessSecret, this.options.accessTtlSeconds);
  }

  signRefresh(subject: TokenSubject): string {
    return this.sign(
      subject,
      "refresh",
      this.options.refreshSecret,
      this.options.refreshTtlSeconds,
    );
  }

  verifyAccess(token: string): VerifiedSubject | null {
    return this.verify(token, "access", this.options.accessSecret);
  }

  verifyRefresh(token: string): VerifiedSubject | null {
    return this.verify(token, "refresh", this.options.refreshSecret);
  }

  private sign(subject: TokenSubject, type: TokenType, secret: string, ttlSeconds: number): string {
    return jwt.sign({ email: subject.email, type, aud: this.options.audience }, secret, {
      algorithm: "HS256",
      subject: String(subject.id),
      expiresIn: ttlSeconds,
    });
  }

  private verify(token: string, type: TokenType, secret: string): VerifiedSubject | null {
    try {
      const payload = jwt.verify(token, secret, {
        algorithms: ["HS256"],
        audience: this.options.audience,
      });
      if (typeof payload === "string") return null;
      if (payload.type !== type) return null;
      const id = Number(payload.sub);
      if (!Number.isInteger(id) || typeof payload.email !== "string") return null;
      return { id, email: payload.email };
    } catch {
      return null;
    }
  }
}
