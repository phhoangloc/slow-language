import { Router } from "express";
import type { RootController } from "../controllers/root.controller.js";

/** Mounted at the application root (not under /api/v1). */
export function createRootRouter(controller: RootController): Router {
  const router = Router();
  router.get("/", controller.getInfo);
  return router;
}
