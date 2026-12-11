import type { RequestHandler } from "express";
import { AppError } from "../errors/app-error.js";
import type { TokenService } from "../services/token.service.js";
import { USER_ACCESS_COOKIE } from "../utils/user-cookies.js";

/**
 * Lets a request through only with a valid user access token (UA-19). The token audience must be
 * "user" (UA-13), so an admin token is refused. The account state is checked by the service.
 * The signed-in account id is stored in `res.locals.userId`.
 */
export function createRequireUser(tokens: TokenService): RequestHandler {
  return (req, res, next) => {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const raw = cookies?.[USER_ACCESS_COOKIE];
    const claims = typeof raw === "string" ? tokens.verifyAccess(raw) : null;
    if (!claims) {
      next(new AppError(401, "UNAUTHORIZED", "Sign in to continue"));
      return;
    }
    res.locals.userId = claims.id;
    next();
  };
}
