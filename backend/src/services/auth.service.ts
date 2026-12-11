import { AppError } from "../errors/app-error.js";
import type { AdminRepository } from "../repositories/admin.repository.js";
import { DUMMY_BCRYPT_HASH, type PasswordHasher } from "./password-hasher.js";
import type { TokenService } from "./token.service.js";

export interface AuthAdmin {
  id: number;
  email: string;
}

export interface LoginResult {
  admin: AuthAdmin;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResult {
  admin: AuthAdmin;
  accessToken: string;
}

const INVALID_CREDENTIALS = () =>
  new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
const INVALID_REFRESH = () =>
  new AppError(401, "INVALID_REFRESH_TOKEN", "Session expired. Sign in again.");

/** Admin login and token refresh (FR-19, FR-23). */
export class AuthService {
  constructor(
    private readonly admins: AdminRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async login(email: string, password: string): Promise<LoginResult> {
    const admin = await this.admins.findByEmail(email);
    const passwordOk = await this.hasher.compare(password, admin?.password ?? DUMMY_BCRYPT_HASH);
    if (!admin || !passwordOk) throw INVALID_CREDENTIALS();

    const subject = { id: admin.id, email: admin.email };
    return {
      admin: { id: admin.id, email: admin.email },
      accessToken: this.tokens.signAccess(subject),
      refreshToken: this.tokens.signRefresh(subject),
    };
  }

  /** Issues a new access token for a valid refresh token of an admin that still exists. */
  async refresh(refreshToken: string | undefined): Promise<RefreshResult> {
    if (!refreshToken) throw INVALID_REFRESH();
    const claims = this.tokens.verifyRefresh(refreshToken);
    if (!claims) throw INVALID_REFRESH();

    const admin = await this.admins.findById(claims.id);
    if (!admin) throw INVALID_REFRESH();

    const subject = { id: admin.id, email: admin.email };
    return {
      admin: { id: admin.id, email: admin.email },
      accessToken: this.tokens.signAccess(subject),
    };
  }
}
