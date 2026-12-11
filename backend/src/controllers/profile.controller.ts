import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { ok } from "../utils/api-response.js";
import { validate } from "../utils/validate.js";
import type { ProfileService } from "../services/profile.service.js";

const changeBody = z
  .object({
    username: z.string().trim().min(6).max(50).optional(),
    email: z.string().trim().toLowerCase().email().max(255).optional(),
    password: z.string().min(8).max(200).optional(),
  })
  .refine(
    (value) =>
      value.username !== undefined || value.email !== undefined || value.password !== undefined,
    { message: "At least one of username, email or password is required" },
  );

const confirmBody = z.object({
  code: z.string().regex(/^\d{6}$/, "The code has 6 digits"),
});

/** Handlers for `/users/me` (USER-07). The guard `requireUser` runs before them. */
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  /** GET /api/v1/users/me (FR-51). */
  me = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.profileService.getProfile(signedInUserId(res)));
    } catch (err) {
      next(err);
    }
  };

  /** PATCH /api/v1/users/me (FR-52). 202: the code was sent to the current email. */
  requestChange = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validate(changeBody, req.body);
      ok(res, await this.profileService.requestChange(signedInUserId(res), input), 202);
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/users/me/confirm (FR-53). */
  confirm = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { code } = validate(confirmBody, req.body);
      ok(res, await this.profileService.confirmChange(signedInUserId(res), code));
    } catch (err) {
      next(err);
    }
  };
}

/** The id set by `requireUser`. The route is never reached without it. */
function signedInUserId(res: Response): number {
  const id: unknown = res.locals.userId;
  if (typeof id !== "number") throw new Error("requireUser must run before profile handlers");
  return id;
}
