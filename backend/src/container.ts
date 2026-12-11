import path from "node:path";
import { env } from "./config/env.js";
import { AdminFileController } from "./controllers/admin-file.controller.js";
import { AdminDictationController } from "./controllers/admin-dictation.controller.js";
import { AdminBlogController } from "./controllers/admin-blog.controller.js";
import { PrismaBlogRepository } from "./repositories/blog.repository.js";
import { BLOG_FOLDER, BlogService } from "./services/blog.service.js";
import { PublicDictationController } from "./controllers/public-dictation.controller.js";
import { PreviewAudioStore } from "./services/preview-audio-store.js";
import { PrismaFileRepository } from "./repositories/file.repository.js";
import { PrismaDictationRepository } from "./repositories/dictation.repository.js";
import { DiskFileStorage } from "./services/file-storage.js";
import { DICTATION_FOLDER, DictationService } from "./services/dictation.service.js";
import { FfmpegAudioChunker } from "./services/audio-chunker.js";
import { YtDlpDownloader } from "./services/youtube-downloader.js";
import {
  GeminiSubtitleGenerator,
  type SubtitleGenerator,
  UnconfiguredSubtitleGenerator,
} from "./services/subtitle-generator.js";
import { FileService } from "./services/file.service.js";
import { HealthController } from "./controllers/health.controller.js";
import { RootController } from "./controllers/root.controller.js";
import type { RequestHandler } from "express";
import { AdminUserController } from "./controllers/admin-user.controller.js";
import { AuthController } from "./controllers/auth.controller.js";
import { UserController } from "./controllers/user.controller.js";
import { getPrisma } from "./database/prisma.js";
import { createRequireAdmin } from "./middlewares/require-admin.middleware.js";
import { PrismaAdminRepository } from "./repositories/admin.repository.js";
import { PrismaHealthRepository } from "./repositories/health.repository.js";
import { PrismaProfileChangeRepository } from "./repositories/profile-change.repository.js";
import { ProfileController } from "./controllers/profile.controller.js";
import { createRequireUser } from "./middlewares/require-user.middleware.js";
import { ProfileService } from "./services/profile.service.js";
import { PrismaUserRepository } from "./repositories/user.repository.js";
import { JwtActivationTokenService } from "./services/activation-token.service.js";
import {
  GoogleAuthLibraryVerifier,
  type GoogleTokenVerifier,
  UnconfiguredGoogleVerifier,
} from "./services/google-token-verifier.js";
import { AuthService } from "./services/auth.service.js";
import { HealthService } from "./services/health.service.js";
import { type Mailer, NodemailerMailer, UnconfiguredMailer } from "./services/mailer.service.js";
import { BcryptPasswordHasher } from "./services/password-hasher.js";
import { JwtTokenService } from "./services/token.service.js";
import { UserService } from "./services/user.service.js";
import { createUserTokenService } from "./services/user-token.service.js";

export interface Container {
  healthController: HealthController;
  rootController: RootController;
  userController: UserController;
  authController: AuthController;
  adminUserController: AdminUserController;
  requireAdmin: RequestHandler;
  profileController: ProfileController;
  requireUser: RequestHandler;
  adminFileController: AdminFileController;
  adminDictationController: AdminDictationController;
  publicDictationController: PublicDictationController;
  /** Largest upload in bytes; the file routes enforce it (UA-24). */
  fileMaxBytes: number;
  /** Largest dictation mp3 or mp4 in bytes (UA-35). */
  dictationMaxBytes: number;
  /** Blog controller (BLOG-01); optional so tests can build a container without blogs. */
  adminBlogController?: AdminBlogController;
  /** Largest blog image in bytes (FR-101). */
  blogImageMaxBytes?: number;
  /** Folder served publicly at /file (FR-62). */
  fileFolder: string;
}

/** Sends real mail only when all SMTP settings are present; otherwise registration returns 503. */
function buildMailer(): Mailer {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = env;
  if (SMTP_HOST && SMTP_USER && SMTP_PASSWORD && MAIL_FROM) {
    return NodemailerMailer.fromSmtp({
      host: SMTP_HOST,
      port: env.SMTP_PORT,
      user: SMTP_USER,
      password: SMTP_PASSWORD,
      from: MAIL_FROM,
    });
  }
  return new UnconfiguredMailer();
}

/** Verifies Google ID tokens only when GOOGLE_CLIENT_ID is set (FR-42). */
function buildGoogleVerifier(): GoogleTokenVerifier {
  return env.GOOGLE_CLIENT_ID
    ? new GoogleAuthLibraryVerifier(env.GOOGLE_CLIENT_ID)
    : new UnconfiguredGoogleVerifier();
}

/** Creates subtitles with Gemini only when GEMINI_API_KEY is set; otherwise dictation returns 503. */
function buildSubtitleGenerator(): SubtitleGenerator {
  return env.GEMINI_API_KEY
    ? new GeminiSubtitleGenerator(
        {
          apiKey: env.GEMINI_API_KEY,
          model: env.GEMINI_TRANSCRIBE_MODEL,
        },
        fetch,
        new FfmpegAudioChunker(env.FFMPEG_PATH),
      )
    : new UnconfiguredSubtitleGenerator();
}

/** Composition root: the only place where classes are created and wired together. */
export function buildContainer(): Container {
  const prisma = getPrisma();

  const healthRepository = new PrismaHealthRepository(prisma);
  const healthService = new HealthService(healthRepository);
  const healthController = new HealthController(healthService);
  const rootController = new RootController();

  const userRepository = new PrismaUserRepository(prisma);
  const passwordHasher = new BcryptPasswordHasher();
  const userTokens = createUserTokenService({
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtlSeconds: env.JWT_ACCESS_TTL_SECONDS,
    refreshTtlSeconds: env.JWT_REFRESH_TTL_SECONDS,
  });

  const userService = new UserService(
    userRepository,
    passwordHasher,
    new JwtActivationTokenService({
      secret: env.JWT_ACTIVATION_SECRET,
      ttlSeconds: env.JWT_ACTIVATION_TTL_SECONDS,
    }),
    buildMailer(),
    { homePublicUrl: env.HOME_PUBLIC_URL },
    userTokens,
    buildGoogleVerifier(),
  );
  const userController = new UserController(userService);

  const profileService = new ProfileService(
    userRepository,
    new PrismaProfileChangeRepository(prisma),
    passwordHasher,
    buildMailer(),
  );
  const profileController = new ProfileController(profileService);
  const requireUser = createRequireUser(userTokens);

  // Admin tokens carry aud "admin", so they are refused on any other audience (UA-13).
  const adminTokens = new JwtTokenService({
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtlSeconds: env.JWT_ACCESS_TTL_SECONDS,
    refreshTtlSeconds: env.JWT_REFRESH_TTL_SECONDS,
    audience: "admin",
  });
  const authService = new AuthService(
    new PrismaAdminRepository(prisma),
    new BcryptPasswordHasher(),
    adminTokens,
  );
  const authController = new AuthController(authService);
  const adminUserController = new AdminUserController(userService);
  const requireAdmin = createRequireAdmin(adminTokens);

  // Files are stored in FILE_UPLOAD_DIR, relative to the backend folder (FR-57, UA-20).
  const fileFolder = path.resolve(process.cwd(), env.FILE_UPLOAD_DIR);
  const fileService = new FileService(
    new PrismaFileRepository(prisma),
    new DiskFileStorage(fileFolder),
    { maxBytes: env.FILE_MAX_BYTES },
  );
  const adminFileController = new AdminFileController(fileService);

  // Dictation mp3 files sit in a subfolder of the file folder, so they are served at
  // /file/dictation/<slug>.mp3 by the same static route (UA-34).
  const dictationService = new DictationService(
    new PrismaDictationRepository(prisma),
    new DiskFileStorage(path.join(fileFolder, DICTATION_FOLDER)),
    buildSubtitleGenerator(),
    { maxBytes: env.DICTATION_MAX_BYTES },
    new YtDlpDownloader(env.YT_DLP_PATH),
  );
  const adminDictationController = new AdminDictationController(dictationService);

  // Blog images sit in a subfolder of the file folder, so they are served at /file/blog/<name> (FR-101).
  const blogService = new BlogService(
    new PrismaBlogRepository(prisma),
    new PrismaDictationRepository(prisma),
    new DiskFileStorage(path.join(fileFolder, BLOG_FOLDER)),
  );
  const adminBlogController = new AdminBlogController(blogService);
  const previewAudio = new PreviewAudioStore(env.PREVIEW_AUDIO_TTL_SECONDS * 1000);
  const publicDictationController = new PublicDictationController(dictationService, previewAudio);

  return {
    adminFileController,
    adminDictationController,
    publicDictationController,
    fileMaxBytes: env.FILE_MAX_BYTES,
    dictationMaxBytes: env.DICTATION_MAX_BYTES,
    adminBlogController,
    blogImageMaxBytes: env.BLOG_IMAGE_MAX_BYTES,
    fileFolder,
    healthController,
    rootController,
    userController,
    authController,
    adminUserController,
    requireAdmin,
    profileController,
    requireUser,
  };
}
