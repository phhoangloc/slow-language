import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";
import type { DictationService } from "../services/dictation.service.js";
import type { PreviewAudioStore, PreviewAudio } from "../services/preview-audio-store.js";
import { ok } from "../utils/api-response.js";
import { validate } from "../utils/validate.js";

/** JSON body of the YouTube preview: the link only (FR-94). */
const youtubeBody = z.object({
  url: z.string().trim().min(1).max(2048),
});

/** Public handlers for `/dictations` (DICTATION-06). No token is needed (FR-93). */
export class PublicDictationController {
  constructor(
    private readonly dictationService: DictationService,
    private readonly previewAudio: PreviewAudioStore,
  ) {}

  /** GET /api/v1/dictations: the saved dictations, newest first (FR-93). */
  list = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.dictationService.listSaved());
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/dictations/preview/file: a subtitle for an mp3 or mp4, nothing stored (FR-94). */
  previewFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) throw new AppError(400, "BAD_REQUEST", "A file is required");
      ok(
        res,
        await this.dictationService.previewFile({
          originalName: req.file.originalname,
          buffer: req.file.buffer,
        }),
      );
    } catch (err) {
      next(err);
    }
  };

  /** POST /api/v1/dictations/preview/youtube: a subtitle for one YouTube link, nothing stored (FR-94). */
  previewYoutube = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = validate(youtubeBody, req.body);
      const preview = await this.dictationService.previewYoutube(body.url);
      const id = this.previewAudio.put(preview.audio);
      ok(res, {
        name: preview.name,
        subtitle: preview.subtitle,
        audioUrl: `/api/v1/dictations/preview/audio/${id}`,
      });
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/dictations/preview/audio/:id: the audio of a YouTube preview (FR-98, UA-73). */
  getPreviewAudio = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const audio = this.previewAudio.get(String(req.params.id));
      if (!audio) throw new AppError(404, "PREVIEW_AUDIO_NOT_FOUND", "Preview audio not found");
      sendAudio(req, res, audio);
    } catch (err) {
      next(err);
    }
  };

  /** GET /api/v1/dictations/:slug: one saved dictation with its subtitle (FR-93). */
  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      ok(res, await this.dictationService.getBySlug(String(req.params.slug)));
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Sends audio with Range support, so the browser can seek to a sentence (FR-98). A range that
 * cannot be met gets 416; without a Range header the whole file is sent.
 */
function sendAudio(req: Request, res: Response, audio: PreviewAudio): void {
  const total = audio.buffer.length;
  res.setHeader("Content-Type", audio.mimeType);
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", "no-store");
  // The home site (another origin) plays this audio; helmet's same-origin policy would block it.
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");

  const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (match && (match[1] !== "" || match[2] !== "")) {
    let start: number;
    let end: number;
    if (match[1] === "") {
      start = Math.max(0, total - Number(match[2]));
      end = total - 1;
    } else {
      start = Number(match[1]);
      end = match[2] === "" ? total - 1 : Math.min(Number(match[2]), total - 1);
    }
    if (start >= total || start > end) {
      res
        .status(416)
        .setHeader("Content-Range", `bytes */${String(total)}`)
        .end();
      return;
    }
    res.status(206);
    res.setHeader("Content-Range", `bytes ${String(start)}-${String(end)}/${String(total)}`);
    res.setHeader("Content-Length", String(end - start + 1));
    res.end(audio.buffer.subarray(start, end + 1));
    return;
  }
  res.setHeader("Content-Length", String(total));
  res.end(audio.buffer);
}
