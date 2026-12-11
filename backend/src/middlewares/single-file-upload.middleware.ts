import type { NextFunction, Request, RequestHandler, Response } from "express";
import multer from "multer";
import { AppError } from "../errors/app-error.js";

/**
 * Runs multer for the single field `file` and turns its size error into the standard 413
 * FILE_TOO_LARGE response (UA-24). Shared by the file and dictation upload routes.
 */
export function singleFile(upload: multer.Multer, maxBytes: number): RequestHandler {
  const handle = upload.single("file");
  return (req: Request, res: Response, next: NextFunction) => {
    handle(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        next(new AppError(413, "FILE_TOO_LARGE", `File is larger than ${String(maxBytes)} bytes`));
        return;
      }
      next(err);
    });
  };
}
