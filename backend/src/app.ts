import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Container } from "./container.js";
import { env } from "./config/env.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js";
import { requestLogger } from "./middlewares/request-logger.middleware.js";
import { createRootRouter } from "./routes/root.routes.js";
import { API_PREFIX, createApiRouter } from "./routes/index.js";

function parseOrigins(raw: string): string[] {
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

/** Factory: builds the Express app from injected controllers. Tests call it with fakes. */
export function createApp(deps: Container): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: parseOrigins(env.CORS_ORIGIN),
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      // Lets browser clients send cookies (fetch with credentials: "include").
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use(requestLogger);

  // Stored files are public (FR-62, UA-20). Only GET is served; unknown names fall through to 404.
  app.use(
    "/file",
    express.static(deps.fileFolder, {
      dotfiles: "ignore",
      index: false,
      setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        // Public files are shown by the CMS on another port, so the cross-origin image load must be allowed (helmet sets same-origin).
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      },
    }),
  );

  app.use(createRootRouter(deps.rootController));
  app.use(
    API_PREFIX,
    createApiRouter({
      healthController: deps.healthController,
      userController: deps.userController,
      authController: deps.authController,
      adminUserController: deps.adminUserController,
      requireAdmin: deps.requireAdmin,
      profileController: deps.profileController,
      requireUser: deps.requireUser,
      adminFileController: deps.adminFileController,
      adminDictationController: deps.adminDictationController,
      publicDictationController: deps.publicDictationController,
      fileMaxBytes: deps.fileMaxBytes,
      dictationMaxBytes: deps.dictationMaxBytes,
      adminBlogController: deps.adminBlogController,
      blogImageMaxBytes: deps.blogImageMaxBytes,
    }),
  );

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}
