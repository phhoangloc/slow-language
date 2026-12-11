import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";
import type { DictationService } from "../services/dictation.service.js";
import { created, ok } from "../utils/api-response.js";
import { validate } from "../utils/validate.js";

/** Multipart fields arrive as strings: a blank name counts as not sent (FR-74). */
const createBody = z.object({
  name: z
    .string()
    .trim()
    .max(255)
    .optional()
    .transform((value) => (value ? value : undefined)),
});

/** JSON body of PATCH: at least one of the two fields, each trimmed and not empty (FR-84). */
const updateBody = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    subtitle: z.string().trim().min(1).optional(),
  })
  .refine((body) => body.name !== undefined || body.subtitle !== undefined, {
    message: "Send name or subtitle",
  });

/** JSON body of POST from-youtube: the link, and an optional name (FR-89). */
const youtubeBody = z.object({
  url: z.string().trim().min(1).max(2048),
  name: z.string().trim().min(1).max(255).optional(),
});

/** Handlers for `/admin/dictations` (DICTATION-01). The guard `requireAdmin` runs before them. */
export class AdminDictationController {
  constructor(private readonly dictationService: DictationService) {}

  /** POST /api/v1/admin/dictations: multipart with the field `file` (mp3) and `name?` (FR-74). */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) throw new AppError(400, "BAD_REQUEST", "A file is required");
      const input = validate(createBody, req.body);
      const view = await this.dictationService.create(
        { originalName: req.file.originalname, buffer: req.file.buffer },
        input,
      );
      created(res, view);
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/admin/dictations/from-youtube: a dictation from one YouTube link (FR-89). */
  createFromYoutube = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = validate(youtubeBody, req.body);
      created(res, await this.dictationService.createFromYoutube(body.url, { name: body.name }));
    } catch (err) {
      next(err);
    }
  };

  /** PATCH /api/v1/admin/dictations/:id: change the name and/or the subtitle (FR-84). */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validate(updateBody, req.body);
      ok(res, await this.dictationService.update(parseId(req.params.id), input));
    } catch (err) {
      next(err);
    }
  };

  /** DELETE /api/v1/admin/dictations/:id: removes the dictation and its mp3 (FR-87). */
  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.dictationService.remove(parseId(req.params.id)));
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/admin/dictations: every dictation, newest first (FR-79). */
  list = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.dictationService.list());
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/admin/dictations/:id: one dictation (FR-80). */
  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.dictationService.get(parseId(req.params.id)));
    } catch (err) {
      next(err);
    }
  };
}

const dictationId = z.coerce.number().int().positive();

function parseId(raw: unknown): number {
  const id = dictationId.safeParse(raw);
  if (!id.success) throw new AppError(400, "BAD_REQUEST", "Invalid dictation id");
  return id.data;
}
