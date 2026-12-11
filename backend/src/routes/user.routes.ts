import { Router } from "express";
import type { UserController } from "../controllers/user.controller.js";

export function createUserRouter(controller: UserController): Router {
  const router = Router();
  router.post("/users", controller.register);
  router.post("/users/activate", controller.activate);
  router.post("/users/login", controller.login);
  router.post("/users/refresh", controller.refresh);
  router.post("/users/google", controller.google);
  router.post("/users/logout", controller.logout);
  return router;
}
