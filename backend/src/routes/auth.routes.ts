import { Router } from "express";
import type { AuthController } from "../controllers/auth.controller.js";

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();
  router.post("/auth/login", controller.login);
  router.post("/auth/refresh", controller.refresh);
  return router;
}
