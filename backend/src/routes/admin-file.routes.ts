import { type RequestHandler, Router } from "express";
import multer from "multer";
import type { AdminFileController } from "../controllers/admin-file.controller.js";
import { singleFile } from "../middlewares/single-file-upload.middleware.js";

/**
 * Routes for `/admin/files` (FILE-01 … FILE-04). Every route needs an admin token. The upload keeps
 * the file in memory and refuses anything over `maxBytes` with 413 FILE_TOO_LARGE (UA-24).
 */
export function createAdminFileRouter(
  controller: AdminFileController,
  requireAdmin: RequestHandler,
  maxBytes: number,
): Router {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
  });

  router.post("/admin/files", requireAdmin, singleFile(upload, maxBytes), controller.upload);
  router.get("/admin/files", requireAdmin, controller.list);
  router.get("/admin/files/:id", requireAdmin, controller.get);
  router.patch("/admin/files/:id", requireAdmin, controller.update);
  router.put(
    "/admin/files/:id/content",
    requireAdmin,
    singleFile(upload, maxBytes),
    controller.replaceContent,
  );
  router.delete("/admin/files/:id", requireAdmin, controller.remove);
  return router;
}
