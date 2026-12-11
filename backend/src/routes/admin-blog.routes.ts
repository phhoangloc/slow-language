import { type RequestHandler, Router } from "express";
import multer from "multer";
import type { AdminBlogController } from "../controllers/admin-blog.controller.js";
import { singleFile } from "../middlewares/single-file-upload.middleware.js";

/**
 * Routes for `/admin/blogs` (BLOG-01 … BLOG-04). All need an admin token. An image above `maxBytes`
 * is refused with 413 FILE_TOO_LARGE, like the other uploads.
 */
export function createAdminBlogRouter(
  controller: AdminBlogController,
  requireAdmin: RequestHandler,
  maxBytes: number,
): Router {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
  });

  router.post("/admin/blogs", requireAdmin, controller.create);
  router.get("/admin/blogs", requireAdmin, controller.list);
  router.post(
    "/admin/blogs/images",
    requireAdmin,
    singleFile(upload, maxBytes),
    controller.uploadImage,
  );
  router.get("/admin/blogs/:id", requireAdmin, controller.get);
  router.patch("/admin/blogs/:id", requireAdmin, controller.update);
  router.delete("/admin/blogs/:id", requireAdmin, controller.remove);
  return router;
}
