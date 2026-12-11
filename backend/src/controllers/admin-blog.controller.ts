import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";
import type { BlogService } from "../services/blog.service.js";
import { created, ok } from "../utils/api-response.js";
import { validate } from "../utils/validate.js";

/** Optional text: blank counts as not sent (FR-100). */
function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => (value ? value : null));
}

/** JSON body of POST and PATCH /admin/blogs (FR-100, FR-106). */
const blogBody = z.object({
  name: z.string().trim().min(1).max(255),
  detail: z.string().trim().min(1).max(200000),
  category: optionalText(100),
  keyword: optionalText(255),
  description: optionalText(500),
  imageUrl: optionalText(500),
  dictationId: z
    .number()
    .int()
    .positive()
    .nullish()
    .transform((value) => value ?? null),
});

/** Reads the id of `/admin/blogs/:id`; anything that is not a positive whole number is not found. */
function parseId(raw: unknown): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(404, "BLOG_NOT_FOUND", "Blog post not found");
  }
  return id;
}

/** Handlers for `/admin/blogs` (BLOG-01 … BLOG-04). The guard `requireAdmin` runs before them. */
export class AdminBlogController {
  constructor(private readonly blogService: BlogService) {}

  /** POST /api/v1/admin/blogs: creates a post (FR-100). */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validate(blogBody, req.body);
      created(res, await this.blogService.create(input));
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/admin/blogs: every post, newest first (FR-104). */
  list = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.blogService.list());
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/admin/blogs/:id: one post (FR-105). */
  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.blogService.get(parseId(req.params.id)));
    } catch (err) {
      next(err);
    }
  };

  /** PATCH /api/v1/admin/blogs/:id: changes a post (FR-106). */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseId(req.params.id);
      const input = validate(blogBody, req.body);
      ok(res, await this.blogService.update(id, input));
    } catch (err) {
      next(err);
    }
  };

  /** DELETE /api/v1/admin/blogs/:id: removes a post (FR-107). */
  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.blogService.remove(parseId(req.params.id)));
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/admin/blogs/images: multipart with the field `file` (FR-101). */
  uploadImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) throw new AppError(400, "BAD_REQUEST", "A file is required");
      created(res, await this.blogService.uploadImage(req.file.buffer));
    } catch (err) {
      next(err);
    }
  };
}
