import { Router } from "express";
import multer from "multer";
import type { PublicDictationController } from "../controllers/public-dictation.controller.js";
import { singleFile } from "../middlewares/single-file-upload.middleware.js";

/**
 * Public routes for `/dictations` (DICTATION-06). They need no token (FR-93). The preview file is
 * kept in memory and refused above `maxBytes` with 413 FILE_TOO_LARGE (FR-94).
 */
export function createDictationPublicRouter(
  controller: PublicDictationController,
  maxBytes: number,
): Router {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
  });

  router.get("/dictations", controller.list);
  router.post("/dictations/preview/file", singleFile(upload, maxBytes), controller.previewFile);
  router.post("/dictations/preview/youtube", controller.previewYoutube);
  router.get("/dictations/preview/audio/:id", controller.getPreviewAudio);
  router.get("/dictations/:slug", controller.get);
  return router;
}
