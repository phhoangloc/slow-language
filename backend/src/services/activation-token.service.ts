import jwt from "jsonwebtoken";

/** Issues and checks the signed token in the activation link. Services depend on this interface. */
export interface ActivationTokenService {
  sign(userId: number, email: string): string;
  /** Returns the account the token was issued for, or null when it is invalid or expired. */
  verify(token: string): { id: number; email: string } | null;
}

export interface ActivationTokenOptions {
  secret: string;
  ttlSeconds: number;
}

const ACTIVATION_AUDIENCE = "activation";

/**
 * HS256 JWT for account activation (UA-04). Its audience is "activation", so an access or refresh
 * token of the other flows is refused even if a secret were shared.
 */
export class JwtActivationTokenService implements ActivationTokenService {
  private readonly options: ActivationTokenOptions;

  constructor(options: ActivationTokenOptions) {
    this.options = options;
  }

  sign(userId: number, email: string): string {
    return jwt.sign({ email, type: "activation", aud: ACTIVATION_AUDIENCE }, this.options.secret, {
      algorithm: "HS256",
      subject: String(userId),
      expiresIn: this.options.ttlSeconds,
    });
  }

  verify(token: string): { id: number; email: string } | null {
    try {
      const payload = jwt.verify(token, this.options.secret, {
        algorithms: ["HS256"],
        audience: ACTIVATION_AUDIENCE,
      });
      if (typeof payload === "string") return null;
      if (payload.type !== "activation") return null;
      const id = Number(payload.sub);
      if (!Number.isInteger(id) || typeof payload.email !== "string") return null;
      return { id, email: payload.email };
    } catch {
      return null;
    }
  }
}
