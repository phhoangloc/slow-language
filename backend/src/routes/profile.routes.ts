import { Router, type RequestHandler } from "express";
import type { ProfileController } from "../controllers/profile.controller.js";

/** Own-profile endpoints (USER-07). Every route needs a user access token. */
export function createProfileRouter(
  controller: ProfileController,
  requireUser: RequestHandler,
): Router {
  const router = Router();
  router.get("/users/me", requireUser, controller.me);
  router.patch("/users/me", requireUser, controller.requestChange);
  router.post("/users/me/confirm", requireUser, controller.confirm);
  return router;
}
