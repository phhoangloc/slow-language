import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";
import type { UserService } from "../services/user.service.js";
import { created, ok } from "../utils/api-response.js";
import { validate } from "../utils/validate.js";

const createBody = z.object({
  username: z.string().trim().min(6).max(50),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(200),
  active: z.boolean().optional(),
});

const updateBody = z
  .object({
    username: z.string().trim().min(6).max(50).optional(),
    email: z.string().trim().toLowerCase().email().max(255).optional(),
    active: z.boolean().optional(),
    isBanned: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "At least one field is required" });

const userId = z.coerce.number().int().positive();

export class AdminUserController {
  constructor(private readonly userService: UserService) {}

  /** GET /api/v1/admin/users. Every account, without passwords (FR-46). */
  list = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.userService.listUsers());
    } catch (err) {
      next(err);
    }
  };

  /** PATCH /api/v1/admin/users/:id. Changes username, email, active or isBanned (FR-48, FR-49). */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = userId.safeParse(req.params.id);
      if (!id.success) throw new AppError(400, "BAD_REQUEST", "Invalid user id");
      const changes = validate(updateBody, req.body);
      ok(res, await this.userService.updateUserByAdmin(id.data, changes));
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/admin/users. Creates an account, active by default (FR-47, UA-07). */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validate(createBody, req.body);
      created(res, await this.userService.createUserByAdmin(input));
    } catch (err) {
      next(err);
    }
  };
}
