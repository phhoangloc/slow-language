import { Router } from "express";
import type { HealthController } from "../controllers/health.controller.js";
import type { RequestHandler } from "express";
import type { AdminUserController } from "../controllers/admin-user.controller.js";
import type { AuthController } from "../controllers/auth.controller.js";
import type { UserController } from "../controllers/user.controller.js";
import { createAdminUserRouter } from "./admin-user.routes.js";
import { createAdminFileRouter } from "./admin-file.routes.js";
import type { AdminFileController } from "../controllers/admin-file.controller.js";
import { createAdminDictationRouter } from "./admin-dictation.routes.js";
import type { AdminDictationController } from "../controllers/admin-dictation.controller.js";
import { createDictationPublicRouter } from "./dictation-public.routes.js";
import { createAdminBlogRouter } from "./admin-blog.routes.js";
import type { AdminBlogController } from "../controllers/admin-blog.controller.js";
import type { PublicDictationController } from "../controllers/public-dictation.controller.js";
import { createAuthRouter } from "./auth.routes.js";
import { createProfileRouter } from "./profile.routes.js";
import type { ProfileController } from "../controllers/profile.controller.js";
import { createHealthRouter } from "./health.routes.js";
import { createUserRouter } from "./user.routes.js";

/** Every versioned endpoint is mounted under this prefix. */
export const API_PREFIX = "/api/v1";

export interface ApiControllers {
  healthController: HealthController;
  userController: UserController;
  authController: AuthController;
  adminUserController: AdminUserController;
  requireAdmin: RequestHandler;
  profileController: ProfileController;
  requireUser: RequestHandler;
  adminFileController: AdminFileController;
  adminDictationController: AdminDictationController;
  publicDictationController: PublicDictationController;
  fileMaxBytes: number;
  dictationMaxBytes: number;
  /** Blog routes (BLOG-01); mounted only when the container provides them. */
  adminBlogController?: AdminBlogController;
  blogImageMaxBytes?: number;
}

/** Builds the versioned router. Feature routers are added here as features are built. */
export function createApiRouter(controllers: ApiControllers): Router {
  const router = Router();
  router.use(createHealthRouter(controllers.healthController));
  router.use(createUserRouter(controllers.userController));
  router.use(createAuthRouter(controllers.authController));
  router.use(createAdminUserRouter(controllers.adminUserController, controllers.requireAdmin));
  router.use(createProfileRouter(controllers.profileController, controllers.requireUser));
  router.use(
    createAdminFileRouter(
      controllers.adminFileController,
      controllers.requireAdmin,
      controllers.fileMaxBytes,
    ),
  );
  router.use(
    createDictationPublicRouter(
      controllers.publicDictationController,
      controllers.dictationMaxBytes,
    ),
  );
  router.use(
    createAdminDictationRouter(
      controllers.adminDictationController,
      controllers.requireAdmin,
      controllers.dictationMaxBytes,
    ),
  );
  if (controllers.adminBlogController && controllers.blogImageMaxBytes !== undefined) {
    router.use(
      createAdminBlogRouter(
        controllers.adminBlogController,
        controllers.requireAdmin,
        controllers.blogImageMaxBytes,
      ),
    );
  }
  return router;
}
