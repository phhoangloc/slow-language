import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../errors/app-error.js";
import type { AuthService } from "../services/auth.service.js";
import { ok } from "../utils/api-response.js";
import {
  ADMIN_ACCESS_COOKIE,
  ADMIN_REFRESH_COOKIE,
  setAccessCookie,
  setRefreshCookie,
} from "../utils/auth-cookies.js";

const loginBody = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** POST /api/v1/auth/login. Sets both cookies; no token appears in the body. */
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = loginBody.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(
          400,
          "BAD_REQUEST",
          "Invalid request body",
          parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        );
      }
      const result = await this.authService.login(parsed.data.email, parsed.data.password);
      setAccessCookie(res, ADMIN_ACCESS_COOKIE, result.accessToken, env.JWT_ACCESS_TTL_SECONDS);
      setRefreshCookie(res, ADMIN_REFRESH_COOKIE, result.refreshToken, env.JWT_REFRESH_TTL_SECONDS);
      ok(res, result.admin);
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/auth/refresh. Reads the refresh cookie and sets a new access cookie. */
  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cookies = req.cookies as Record<string, unknown> | undefined;
      const raw = cookies?.[ADMIN_REFRESH_COOKIE];
      const result = await this.authService.refresh(typeof raw === "string" ? raw : undefined);
      setAccessCookie(res, ADMIN_ACCESS_COOKIE, result.accessToken, env.JWT_ACCESS_TTL_SECONDS);
      ok(res, result.admin);
    } catch (err) {
      next(err);
    }
  };
}
