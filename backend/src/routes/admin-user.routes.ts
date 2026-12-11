import { type RequestHandler, Router } from "express";
import type { AdminUserController } from "../controllers/admin-user.controller.js";

export function createAdminUserRouter(
  controller: AdminUserController,
  requireAdmin: RequestHandler,
): Router {
  const router = Router();
  router.get("/admin/users", requireAdmin, controller.list);
  router.post("/admin/users", requireAdmin, controller.create);
  router.patch("/admin/users/:id", requireAdmin, controller.update);
  return router;
}
