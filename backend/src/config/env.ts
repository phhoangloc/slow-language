import "dotenv/config";
import { z } from "zod";

const SECRET_MIN_LENGTH = 32;
const SECRET_MIN_LENGTH_TEXT = "32";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    CORS_ORIGIN: z.string().default(""),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),

    JWT_ACCESS_SECRET: z
      .string()
      .min(
        SECRET_MIN_LENGTH,
        `JWT_ACCESS_SECRET must be at least ${SECRET_MIN_LENGTH_TEXT} characters`,
      ),
    JWT_REFRESH_SECRET: z
      .string()
      .min(
        SECRET_MIN_LENGTH,
        `JWT_REFRESH_SECRET must be at least ${SECRET_MIN_LENGTH_TEXT} characters`,
      ),
    JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(604800),

    // Account activation (USER-01): a signed link sent by email.
    JWT_ACTIVATION_SECRET: z
      .string()
      .min(
        SECRET_MIN_LENGTH,
        `JWT_ACTIVATION_SECRET must be at least ${SECRET_MIN_LENGTH_TEXT} characters`,
      ),
    JWT_ACTIVATION_TTL_SECONDS: z.coerce.number().int().positive().default(86400),
    // Home site origin, used to build the activation link. Must match the home app.
    HOME_PUBLIC_URL: z.string().url().default("http://localhost:3000"),

    // SMTP settings for the activation email (NFR-10). Required only when registration is used.
    SMTP_HOST: z.string().min(1).optional(),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_USER: z.string().min(1).optional(),
    SMTP_PASSWORD: z.string().min(1).optional(),
    MAIL_FROM: z.string().min(1).optional(),

    // Google login (USER-02). Required only by `POST /api/v1/users/google`.
    GOOGLE_CLIENT_ID: z.string().min(1).optional(),

    // File uploads (FILE-01). Stored files live in FILE_UPLOAD_DIR (relative to backend/) and are served at /file.
    FILE_UPLOAD_DIR: z.string().min(1).default("public/file"),
    FILE_MAX_BYTES: z.coerce.number().int().positive().default(10485760),
    // Largest dictation file (mp3 or mp4) in bytes (UA-35, UA-61); 150 MB by default.
    DICTATION_MAX_BYTES: z.coerce.number().int().positive().default(157286400),
    BLOG_IMAGE_MAX_BYTES: z.coerce.number().int().positive().default(5242880),
    // How long the audio of a YouTube preview stays in memory, for the create modal (UA-73).
    PREVIEW_AUDIO_TTL_SECONDS: z.coerce.number().int().positive().default(1800),

    // Dictation subtitles (DICTATION-01). GEMINI_API_KEY is required only by POST /api/v1/admin/dictations.
    GEMINI_API_KEY: z.string().min(1).optional(),
    GEMINI_TRANSCRIBE_MODEL: z.string().min(1).default("gemini-3.5-transcribe"),
    // ffmpeg cuts long dictation audio into pieces for Gemini (UA-64). Default: found on PATH.
    FFMPEG_PATH: z.string().min(1).default("ffmpeg"),
    // yt-dlp downloads the audio of a YouTube link (DICTATION-05, FR-92). Default: found on PATH.
    YT_DLP_PATH: z.string().min(1).default("yt-dlp"),

    // Used only by `npm run db:seed` to create the first admin.
    ADMIN_EMAIL: z.string().email().optional(),
    ADMIN_PASSWORD: z.string().min(1).optional(),
  })
  .refine((value) => value.JWT_ACCESS_SECRET !== value.JWT_REFRESH_SECRET, {
    message: "JWT_REFRESH_SECRET must differ from JWT_ACCESS_SECRET",
    path: ["JWT_REFRESH_SECRET"],
  });

export type Env = z.infer<typeof envSchema>;

/** Validates process.env. Exits with code 1 and a readable message when invalid. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => {
      const name = issue.path.join(".") || "(root)";
      return `  - ${name}: ${issue.message}`;
    });
    process.stderr.write(`Invalid environment configuration:\n${lines.join("\n")}\n`);
    process.exit(1);
  }
  return result.data;
}

export const env: Env = loadEnv();
