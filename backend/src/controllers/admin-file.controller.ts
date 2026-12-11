import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";
import type { FileService } from "../services/file.service.js";
import { created, ok } from "../utils/api-response.js";
import { validate } from "../utils/validate.js";

/** Multipart fields arrive as strings: a blank value counts as not sent. */
const uploadBody = z.object({
  name: z
    .string()
    .trim()
    .max(255)
    .optional()
    .transform((value) => (value ? value : undefined)),
  detail: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value ? value : undefined)),
});

const updateBody = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    detail: z.string().trim().max(2000).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "At least one field is required" });

const fileId = z.coerce.number().int().positive();

/** Handlers for `/admin/files` (FILE-01 … FILE-04). The guard `requireAdmin` runs before them. */
export class AdminFileController {
  constructor(private readonly fileService: FileService) {}

  /** POST /api/v1/admin/files: multipart with the field `file` (FR-57). */
  upload = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) throw new AppError(400, "BAD_REQUEST", "A file is required");
      const input = validate(uploadBody, req.body);
      const view = await this.fileService.create(
        {
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          buffer: req.file.buffer,
        },
        input,
      );
      created(res, view);
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/admin/files: every file, newest first (FR-58). */
  list = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.fileService.list());
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/admin/files/:id (FR-59). */
  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.fileService.get(parseId(req.params.id)));
    } catch (err) {
      next(err);
    }
  };

  /** PATCH /api/v1/admin/files/:id: rename and/or detail (FR-60). */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseId(req.params.id);
      const changes = validate(updateBody, req.body);
      ok(res, await this.fileService.update(id, changes));
    } catch (err) {
      next(err);
    }
  };

  /** PUT /api/v1/admin/files/:id/content: multipart with the field `file` (FR-71). */
  replaceContent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseId(req.params.id);
      if (!req.file) throw new AppError(400, "BAD_REQUEST", "A file is required");
      ok(
        res,
        await this.fileService.replaceContent(id, {
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          buffer: req.file.buffer,
        }),
      );
    } catch (err) {
      next(err);
    }
  };

  /** DELETE /api/v1/admin/files/:id (FR-61). */
  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.fileService.remove(parseId(req.params.id)));
    } catch (err) {
      next(err);
    }
  };
}

function parseId(raw: unknown): number {
  const id = fileId.safeParse(raw);
  if (!id.success) throw new AppError(400, "BAD_REQUEST", "Invalid file id");
  return id.data;
}
