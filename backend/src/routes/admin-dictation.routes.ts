import { type RequestHandler, Router } from "express";
import multer from "multer";
import type { AdminDictationController } from "../controllers/admin-dictation.controller.js";
import { singleFile } from "../middlewares/single-file-upload.middleware.js";

/**
 * Routes for `/admin/dictations` (DICTATION-01). The route needs an admin token. The mp3 or mp4 is
 * kept in memory and refused above `maxBytes` with 413 FILE_TOO_LARGE (UA-35).
 */
export function createAdminDictationRouter(
  controller: AdminDictationController,
  requireAdmin: RequestHandler,
  maxBytes: number,
): Router {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
  });

  router.post("/admin/dictations", requireAdmin, singleFile(upload, maxBytes), controller.create);
  router.post("/admin/dictations/from-youtube", requireAdmin, controller.createFromYoutube);
  router.get("/admin/dictations", requireAdmin, controller.list);
  router.patch("/admin/dictations/:id", requireAdmin, controller.update);
  router.delete("/admin/dictations/:id", requireAdmin, controller.remove);
  router.get("/admin/dictations/:id", requireAdmin, controller.get);
  return router;
}
