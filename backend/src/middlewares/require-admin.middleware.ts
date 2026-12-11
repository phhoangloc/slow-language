import type { RequestHandler } from "express";
import { AppError } from "../errors/app-error.js";
import type { TokenService } from "../services/token.service.js";
import { ADMIN_ACCESS_COOKIE } from "../utils/auth-cookies.js";

/**
 * Lets a request through only with a valid admin access token (ADMIN-01). Anything else gets
 * 401 UNAUTHORIZED. The token audience must be "admin", so a user token is refused here (UA-13).
 */
export function createRequireAdmin(tokens: TokenService): RequestHandler {
  return (req, _res, next) => {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const raw = cookies?.[ADMIN_ACCESS_COOKIE];
    const admin = typeof raw === "string" ? tokens.verifyAccess(raw) : null;
    if (!admin) {
      next(new AppError(401, "UNAUTHORIZED", "Sign in as an administrator"));
      return;
    }
    next();
  };
}
