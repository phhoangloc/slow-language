import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { validate } from "../utils/validate.js";
import type { UserService } from "../services/user.service.js";
import { created, ok } from "../utils/api-response.js";
import { clearCookie, setAccessCookie, setRefreshCookie } from "../utils/auth-cookies.js";
import { USER_ACCESS_COOKIE, USER_REFRESH_COOKIE } from "../utils/user-cookies.js";
import { env } from "../config/env.js";

const registerBody = z.object({
  username: z.string().trim().min(6).max(50),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(200),
});

const loginBody = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const googleBody = z.object({
  idToken: z.string().min(1),
});

const activateBody = z.object({
  token: z.string().min(1),
});

export class UserController {
  constructor(private readonly userService: UserService) {}

  /** POST /api/v1/users. 201 with the inactive account; the activation mail is sent. */
  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validate(registerBody, req.body);
      const user = await this.userService.register(input);
      created(res, user);
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/users/activate. 200 with `active: true`. */
  activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { token } = validate(activateBody, req.body);
      const result = await this.userService.activate(token);
      ok(res, result);
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/users/login. Sets both user cookies; no token appears in the body (FR-39). */
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = validate(loginBody, req.body);
      const result = await this.userService.login(email, password);
      setAccessCookie(res, USER_ACCESS_COOKIE, result.accessToken, env.JWT_ACCESS_TTL_SECONDS);
      setRefreshCookie(res, USER_REFRESH_COOKIE, result.refreshToken, env.JWT_REFRESH_TTL_SECONDS);
      ok(res, result.user);
    } catch (err) {
      next(err);
    }
  };

  /**
   * POST /api/v1/users/google (FR-42). An existing account gets the user cookies (200);
   * a new account is created inactive, and the activation mail is sent (201, no cookies).
   */
  google = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { idToken } = validate(googleBody, req.body);
      const outcome = await this.userService.loginWithGoogle(idToken);
      if (outcome.kind === "activation-sent") {
        created(res, outcome.user);
        return;
      }
      const { result } = outcome;
      setAccessCookie(res, USER_ACCESS_COOKIE, result.accessToken, env.JWT_ACCESS_TTL_SECONDS);
      setRefreshCookie(res, USER_REFRESH_COOKIE, result.refreshToken, env.JWT_REFRESH_TTL_SECONDS);
      ok(res, result.user);
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/users/refresh. Reads the refresh cookie and sets a new access cookie (FR-40). */
  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cookies = req.cookies as Record<string, unknown> | undefined;
      const raw = cookies?.[USER_REFRESH_COOKIE];
      const result = await this.userService.refresh(typeof raw === "string" ? raw : undefined);
      setAccessCookie(res, USER_ACCESS_COOKIE, result.accessToken, env.JWT_ACCESS_TTL_SECONDS);
      ok(res, result.user);
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/users/logout. Clears both user cookies; needs no session (FR-67, UA-27). */
  logout = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      clearCookie(res, USER_ACCESS_COOKIE);
      clearCookie(res, USER_REFRESH_COOKIE);
      ok(res, { loggedOut: true });
    } catch (err) {
      next(err);
    }
  };
}
