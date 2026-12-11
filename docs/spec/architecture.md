# Backend Project — Architecture

> Source: ideas/main.idea.md, ideas/cms.frontend.md, ideas/home.frontend.md · Updated: 2026-12-11

## 1. System overview

```mermaid
flowchart LR
    subgraph Clients
        C1[Browser / mobile app]
        C2[curl / Postman]
        C3[CMS admin app - Next.js, port 3001]
        C4[Home site - Next.js, port 3000]
    end
    subgraph Backend["backend/ (Express, port 4000)"]
        R[routes] --> CT[controllers] --> S[services] --> RP[repositories]
    end
    C1 -->|HTTP JSON| R
    C2 -->|HTTP JSON| R
    C3 -->|HTTP JSON, credentials included| R
    C4 -.->|planned: no call in this release| R
    RP -->|Prisma Client| DB[(MySQL 8.0)]
```

Three sub-applications and one database: the Backend API (`backend/`), the CMS admin app (`cms/`, §11) and the home site (`home/`, §12). The CMS is a client of the Backend API; the home site is a second front-end that can use the same API later. Future front-end apps are clients of the same API.

## 2. Tech stack

| Component             | Technology                                               | Suggested version                            | Rationale                                                                                      |
| --------------------- | -------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Runtime               | Node.js                                                  | 22 LTS                                       | Required by idea; LTS for stability                                                            |
| Language              | TypeScript                                               | 5.x (strict)                                 | Required by idea; type safety for layers and DI                                                |
| Web framework         | Express                                                  | 5.x                                          | Required by idea; minimal, widely known                                                        |
| ORM / DB client       | Prisma                                                   | 6.x                                          | Required by idea; typed client, migrations, connection pool                                    |
| Database              | MySQL                                                    | 8.0                                          | Required by idea                                                                               |
| Config validation     | zod                                                      | 3.x                                          | Fails fast on bad `.env` values                                                                |
| Security headers      | helmet                                                   | 8.x                                          | Standard Express hardening                                                                     |
| CORS                  | cors                                                     | 2.x                                          | Origin allow-list from `CORS_ORIGIN`                                                           |
| Mail                  | nodemailer                                               | 7.x                                          | SMTP for the activation mail, behind the `Mailer` interface (user accounts, US-29)             |
| Password hashing      | bcryptjs                                                 | 3.x                                          | bcrypt cost 12, behind the `PasswordHasher` interface (US-17)                                  |
| Subtitles (dictation) | Gemini API, `generateContent` (REST)                     | model from `GEMINI_TRANSCRIBE_MODEL`         | Creates the WebVTT subtitle of an mp3 (DICTATION-01); behind the `SubtitleGenerator` interface |
| Request logging       | morgan                                                   | 1.x                                          | One line per HTTP request                                                                      |
| Env loading           | dotenv                                                   | 16.x                                         | Loads `.env` in development (Prisma also reads `.env`)                                         |
| Module system         | ES modules                                               | `"type": "module"` in `backend/package.json` | Required by `NodeNext` resolution and `.js` import extensions in TypeScript source             |
| Dev runner            | tsx                                                      | 4.x                                          | Runs TypeScript directly in `npm run dev`                                                      |
| Lint                  | ESLint (flat config) + typescript-eslint                 | 9.x                                          | Code quality gate                                                                              |
| Format                | Prettier                                                 | 3.x                                          | One style for the whole repo                                                                   |
| Tests                 | Vitest + supertest                                       | 3.x / 7.x                                    | Fast TypeScript tests; HTTP-level tests of Express app                                         |
| CMS framework (CMS)   | Next.js, App Router                                      | 15 or later (latest stable at scaffold time) | Required by idea; server and client components, file-based routing                             |
| CMS language (CMS)    | TypeScript                                               | 5.x (strict)                                 | Required by idea                                                                               |
| CMS styling (CMS)     | Tailwind CSS                                             | 4.x                                          | Required by idea; styles reference design tokens                                               |
| CMS icons (CMS)       | lucide-react                                             | latest                                       | Icon set named by the design guide                                                             |
| CMS font (CMS)        | Noto Sans via `next/font/google`                         | —                                            | Font used by the Dashboard design                                                              |
| CMS tests (CMS)       | Vitest                                                   | 3.x                                          | Unit tests for the API client                                                                  |
| Home framework (home) | Next.js, App Router                                      | 16.x (same as the CMS)                       | Required by idea; static home page with the shell                                              |
| Home language (home)  | TypeScript                                               | 5.x (strict)                                 | Required by idea                                                                               |
| Home styling (home)   | Tailwind CSS                                             | 4.x                                          | Required by idea; design tokens in `globals.css`                                               |
| Home icons (home)     | lucide-react                                             | latest                                       | Sun and moon icons for the theme toggle (A-27)                                                 |
| Home fonts (home)     | Newsreader, Geist, JetBrains Mono via `next/font/google` | —                                            | Type system of the design (A-28)                                                               |
| Home tests (home)     | Vitest                                                   | 3.x                                          | Unit tests for the config and the API client                                                   |

Exact versions are whatever `npm install` resolves at scaffold time within these majors; they are pinned by `package-lock.json`.

## 3. Layered architecture

```mermaid
flowchart TB
    HTTP[HTTP request] --> MW[Global middlewares: helmet, cors, json, request logger]
    MW --> RT[Routes: map path + method to controller]
    RT --> CT[Controllers: parse request, call service, shape response]
    CT --> SV[Services: business rules, orchestration]
    SV --> RP[Repositories: data access behind an interface]
    RP --> PC[Prisma client singleton]
    PC --> DB[(MySQL)]
    MW -. errors .-> EM[Error middleware: builds error envelope]
    CT -. errors .-> EM
```

| Layer         | Folder                                                                          | Responsibility                                                               | May import                                          | Must not                         |
| ------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------- |
| Route         | `src/routes/`                                                                   | Declare path, method, middleware, controller method. Mount under `/api/v1`.  | controllers, middlewares                            | contain logic                    |
| Controller    | `src/controllers/`                                                              | Read `req`, call one service method, call `ok()`/`created()` or `next(err)`. | services, utils                                     | contain business rules; touch DB |
| Service       | `src/services/`                                                                 | Business rules; combine repositories; throw `AppError`.                      | repository **interfaces**, errors                   | import Prisma or Express types   |
| Repository    | `src/repositories/`                                                             | All data access. Interface + Prisma implementation.                          | `getPrisma()` from `src/database/prisma.ts`, models | contain business rules           |
| Cross-cutting | `src/middlewares/`, `src/errors/`, `src/utils/`, `src/config/`, `src/database/` | Shared infrastructure.                                                       | —                                                   | hold feature logic               |

## 4. Design patterns and SOLID

| Pattern / principle               | Where                                   | How                                                                                                                                                                                                                                                                      |
| --------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Repository**                    | `src/repositories/health.repository.ts` | `HealthRepository` interface; `PrismaHealthRepository` implements it. Services depend only on the interface.                                                                                                                                                             |
| **Dependency Injection** (manual) | `src/container.ts`                      | Composition root gets the shared client via `getPrisma()`, creates repositories, services and controllers, and passes them down. No global service locator.                                                                                                              |
| **Singleton**                     | `src/database/prisma.ts`                | One `PrismaClient` per process, created lazily by `getPrisma()` and reused; `disconnectPrisma()` for shutdown. Only `src/database/` and `src/repositories/` import `@prisma/client`; `src/container.ts` and `src/server.ts` use only `getPrisma()`/`disconnectPrisma()`. |
| **Factory function**              | `src/app.ts`                            | `createApp(deps)` builds the Express app; tests call it with fakes.                                                                                                                                                                                                      |
| **Chain of Responsibility**       | Express middleware stack                | Requests pass through middlewares in order; errors skip to error middleware.                                                                                                                                                                                             |
| **Strategy (ready)**              | `src/errors/`                           | Error-to-response mapping is a single function; new error types add a mapping, not an `if` chain in controllers.                                                                                                                                                         |
| **SRP**                           | every file                              | One class/function group per file, one layer per folder.                                                                                                                                                                                                                 |
| **OCP**                           | routes + repositories                   | New resource = new route, controller, service, repository files; existing ones are not modified.                                                                                                                                                                         |
| **LSP**                           | repositories                            | Any `HealthRepository` implementation (Prisma, fake) can replace another.                                                                                                                                                                                                |
| **ISP**                           | interfaces                              | Interfaces expose only the methods the caller needs (`ping()` only for health).                                                                                                                                                                                          |
| **DIP**                           | services                                | Services depend on repository interfaces, not on Prisma.                                                                                                                                                                                                                 |

## 5. Environment variables

Single source: `backend/.env` (local, git-ignored). Template: `backend/.env.example` (committed, placeholder values).

| Variable                                                            | App         | Example                                              | Required?                     | Default                                                                                    | Used by                                                                                                                                        |
| ------------------------------------------------------------------- | ----------- | ---------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                                                          | Backend API | `development`                                        | No                            | `development`                                                                              | config, error middleware (`production` hides details)                                                                                          |
| `PORT`                                                              | Backend API | `4000`                                               | No                            | `4000`                                                                                     | `server.ts`                                                                                                                                    |
| `DATABASE_URL`                                                      | Backend API | `mysql://user:password@localhost:3306/backend_db`    | **Yes**                       | —                                                                                          | Prisma (`prisma/schema.prisma`, `database/prisma.ts`)                                                                                          |
| `CORS_ORIGIN`                                                       | Backend API | `http://localhost:3000`                              | No                            | empty (no cross-origin access)                                                             | `app.ts` CORS allow-list; comma-separated                                                                                                      |
| `JWT_ACCESS_SECRET`                                                 | Backend API | `replace-with-a-random-string-of-32-plus-characters` | **Yes**                       | —                                                                                          | Signs the admin and user access tokens (HS256); at least 32 characters, different from the refresh secret                                      |
| `JWT_REFRESH_SECRET`                                                | Backend API | `replace-with-a-different-random-string`             | **Yes**                       | —                                                                                          | Signs the admin and user refresh tokens; must differ from `JWT_ACCESS_SECRET`                                                                  |
| `JWT_ACCESS_TTL_SECONDS`                                            | Backend API | `900`                                                | No                            | `900`                                                                                      | Access token and access cookie lifetime                                                                                                        |
| `JWT_REFRESH_TTL_SECONDS`                                           | Backend API | `604800`                                             | No                            | `604800`                                                                                   | Refresh token and refresh cookie lifetime                                                                                                      |
| `ADMIN_EMAIL`                                                       | Backend API | `admin@example.com`                                  | For `npm run db:seed`         | —                                                                                          | First admin email; read only by the seed script (FR-24)                                                                                        |
| `ADMIN_PASSWORD`                                                    | Backend API | `replace-with-a-strong-password`                     | For `npm run db:seed`         | —                                                                                          | First admin password; stored only as a bcrypt hash (FR-24)                                                                                     |
| `JWT_ACTIVATION_SECRET`                                             | Backend API | `replace-with-a-random-string-of-32-plus-characters` | **Yes** (user accounts)       | —                                                                                          | `ActivationTokenService`; must differ from the JWT access and refresh secrets                                                                  |
| `JWT_ACTIVATION_TTL_SECONDS`                                        | Backend API | `86400`                                              | No                            | `86400`                                                                                    | Lifetime of the activation link token                                                                                                          |
| `HOME_PUBLIC_URL`                                                   | Backend API | `http://localhost:3000`                              | No                            | `http://localhost:3000`                                                                    | Origin used to build the activation link (`/activate?token=…`)                                                                                 |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | Backend API | `smtp.example.com`, `587`, …                         | **Yes** for registration      | `587` for the port                                                                         | `NodemailerMailer`; secrets stay in `.env`, never in code (NFR-10)                                                                             |
| `GOOGLE_CLIENT_ID`                                                  | Backend API | (Google OAuth client id)                             | **Yes** for Google login only | —                                                                                          | `POST /api/v1/users/google` ID-token check (OQ-12)                                                                                             |
| `FILE_UPLOAD_DIR`                                                   | Backend API | `public/file`                                        | No                            | `public/file`                                                                              |
| `FILE_MAX_BYTES`                                                    | Backend API | `10485760`                                           | No                            | `10485760` (10 MB)                                                                         |
| `DICTATION_MAX_BYTES`                                               | Backend API | `157286400`                                          | No                            | `157286400` (150 MB, mp3 or mp4 dictation)                                                 |
| `BLOG_IMAGE_MAX_BYTES`                                              | Backend API | `5242880`                                            | No                            | `5242880` (5 MB, blog image, FR-101)                                                       |
| `PREVIEW_AUDIO_TTL_SECONDS`                                         | Backend API | `1800`                                               | No                            | Seconds the audio of a YouTube preview stays in memory for the create modal (UA-73, FR-98) |
| `FFMPEG_PATH`                                                       | Backend API | `ffmpeg`                                             | No                            | `ffmpeg` on PATH (cuts dictation audio, UA-64)                                             |
| `YT_DLP_PATH`                                                       | Backend API | `yt-dlp`                                             | No                            | `yt-dlp` on PATH (downloads YouTube audio, DICTATION-05)                                   |
| `GEMINI_API_KEY`                                                    | Backend API | (Gemini API key)                                     | **Yes** for dictation only    | —                                                                                          | `GeminiSubtitleGenerator` (`x-goog-api-key` header); sent only to the Gemini API (`dictation-requirement.md` FR-73, FR-75)                     |
| `GEMINI_TRANSCRIBE_MODEL`                                           | Backend API | `gemini-3.5-transcribe`                              | No                            | `gemini-3.5-transcribe`                                                                    | Model used for the dictation subtitle (`dictation-requirement.md` UA-37)                                                                       |
| `LOG_LEVEL`                                                         | Backend API | `info`                                               | No                            | `info`                                                                                     | logger (`debug`, `info`, `warn`, `error`)                                                                                                      |
| `NEXT_PUBLIC_API_URL`                                               | CMS, home   | `http://localhost:4000`                              | **Yes**                       | —                                                                                          | CMS API client (`cms/src/lib/config/env.ts`) and home API client (`home/src/lib/config/env.ts`); exposed to the browser, so it holds no secret |

`src/config/env.ts` validates these with zod and exports one typed `env` object. No other file reads `process.env`.

## 6. Error handling

- Expected errors: `AppError` (`src/errors/app-error.ts`) with `statusCode`, `code`, `message`, optional `details`.
- Unexpected errors: caught by `error.middleware.ts`, logged with stack, returned as `500 INTERNAL_ERROR`.
- Malformed JSON: body-parser `SyntaxError` mapped to `400 BAD_REQUEST`.
- 404: `not-found.middleware.ts` runs after all routes.
- Response shape: see `functional-design.md` §4.
- Process-level: `unhandledRejection` and `uncaughtException` are logged, then the process exits with code 1.

## 7. Logging

- `morgan` writes one line per request: `METHOD path status contentLength - responseTime ms`.
- Application logs use `src/config/logger.ts`: a small wrapper with `debug`, `info`, `warn`, `error` that respects `LOG_LEVEL` and writes to stdout/stderr.
- Logs never contain `DATABASE_URL` or any secret.

## 8. CORS

- Allowed origins = `CORS_ORIGIN` split on commas, trimmed, empty entries removed.
- If empty, no origin is allowed (cross-origin browser requests are blocked).
- The CMS origin `http://localhost:3001` must be in `CORS_ORIGIN` (`CORS_ORIGIN=http://localhost:3000,http://localhost:3001` in local development).
- The home origin `http://localhost:3000` is the same value as the first entry of that default, so the home site needs no backend change (A-22).
- Methods allowed: `GET, POST, PUT, PATCH, DELETE, OPTIONS`.
- Credentials: **on** (`Access-Control-Allow-Credentials: true`). The CMS calls the API with `fetch(..., { credentials: "include" })`, and a browser ignores a cross-origin response that is credentialed without this header.

## 9. Basic security

- `helmet()` sets security headers.
- `express.json({ limit: "100kb" })`.
- `x-powered-by` disabled (helmet does this).
- No secrets in code; `.env` git-ignored.
- Prisma uses parameterized queries; the health check uses a constant `SELECT 1` (no user input in raw SQL).
- Graceful shutdown: on `SIGINT`/`SIGTERM`, stop accepting connections, disconnect Prisma, exit.

## 10. Runtime process

```mermaid
flowchart LR
    A[server.ts] --> B[env from config/env.ts]
    B --> C[container.ts builds dependencies]
    C --> D[app.ts createApp]
    D --> E[app.listen PORT]
    E --> F{SIGINT / SIGTERM}
    F --> G[server.close + disconnectPrisma]
```

## 11. CMS front-end (`cms/`)

```mermaid
flowchart TB
    subgraph CMS["cms/ (Next.js App Router, port 3001)"]
        APP["app/ - layout.tsx, page.tsx (pages)"] --> COMP["components/ - layout, dashboard, ui"]
        APP --> API["lib/api/ - API client"]
        API --> CFG["lib/config/env.ts - NEXT_PUBLIC_API_URL"]
    end
    API -->|fetch, credentials include| B["Backend API :4000"]
```

| Layer            | Folder            | Responsibility                                                                                             | Rules                                                                                                             |
| ---------------- | ----------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Pages and layout | `src/app/`        | Routes, page composition, global fonts and CSS.                                                            | Pages do not call `fetch` directly.                                                                               |
| Components       | `src/components/` | Presentational UI. `layout/` for the shell, `ui/` for shared primitives, `dashboard/` for Dashboard parts. | Components receive data as props; only `dashboard/backend-status-card.tsx` is a client component that loads data. |
| API client       | `src/lib/api/`    | The only code that calls the backend; parses envelopes; throws `ApiError`.                                 | Always `credentials: "include"`.                                                                                  |
| Config           | `src/lib/config/` | Reads and validates `NEXT_PUBLIC_API_URL`.                                                                 | Only file that reads `process.env` in the CMS.                                                                    |
| Types            | `src/types/`      | `SuccessEnvelope`, `ErrorEnvelope`, response data types.                                                   | Mirror `functional-design.md` §4.                                                                                 |

Design tokens (colors, font, radii) are defined once in `src/app/globals.css` (Tailwind `@theme`); components use the token classes, never hex values (FR-17).

Environment variables (CMS):

| Variable              | App | Example                 | Required? | Used by             |
| --------------------- | --- | ----------------------- | --------- | ------------------- |
| `NEXT_PUBLIC_API_URL` | CMS | `http://localhost:4000` | Yes       | `lib/config/env.ts` |

Cookies and CORS: the admin login sets two httpOnly cookies on the API origin, `access_token` and `refresh_token`, with `SameSite=Lax`, `Path=/`, `secure` in production, and `Max-Age` equal to the token TTL. The CMS sends them with `credentials: "include"`. Because `localhost:3000`/`:3001` differ only by port, the cookies are same-site; the backend `CORS_ORIGIN` must list the CMS origin exactly and `Access-Control-Allow-Credentials` is on (§8). User cookies (`user_access_token`, `user_refresh_token`) use the same rules (see `user-requirement.md`).

## 12. Home front-end (`home/`)

```mermaid
flowchart TB
    subgraph HOME["home/ (Next.js App Router, port 3000)"]
        HAPP["app/ - layout.tsx, page.tsx (pages)"] --> HCOMP["components/ - layout, home, ui"]
        HAPP --> HCFG["lib/config/env.ts - NEXT_PUBLIC_API_URL"]
        HCOMP --> HAPI["lib/api/ - API client (not called by a page yet)"]
        HAPI --> HCFG
    end
    HAPI -.->|planned| B["Backend API :4000"]
```

| Layer            | Folder            | Responsibility                                                                                                       | Rules                                                                                            |
| ---------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Pages and layout | `src/app/`        | Root layout with fonts, `globals.css`, header and footer; `page.tsx` home page.                                      | Pages hold static content and no `fetch` (FR-32).                                                |
| Components       | `src/components/` | `layout/` (header, footer, theme toggle), `home/` (hero, empty content area), `ui/` (Button, Card, Badge, Wordmark). | Presentational. Only `layout/theme-toggle.tsx` is a client component (it holds the theme state). |
| API client       | `src/lib/api/`    | The only code that calls the backend; parses envelopes; throws `ApiError`.                                           | Always `credentials: "include"`.                                                                 |
| Config           | `src/lib/config/` | Reads and validates `NEXT_PUBLIC_API_URL`.                                                                           | Only file that reads `process.env` in the home app.                                              |
| Types            | `src/types/`      | `SuccessEnvelope`, `ErrorEnvelope`, `HealthData`.                                                                    | Mirror `functional-design.md` §4.                                                                |

Design tokens (colours for the light and dark theme, font families, radii) are defined once in `home/src/app/globals.css` (Tailwind `@theme` and `[data-theme]` blocks), as for the CMS (FR-33). The theme is set by the `data-theme` attribute on `<html>`; nothing is stored (FR-29).

Environment variables (home):

| Variable              | App  | Example                 | Required? | Used by             |
| --------------------- | ---- | ----------------------- | --------- | ------------------- |
| `NEXT_PUBLIC_API_URL` | home | `http://localhost:4000` | Yes       | `lib/config/env.ts` |

Cookies and CORS: the home site sets no cookies in this release. When a page calls the backend, it sends `credentials: "include"`, and the origin `http://localhost:3000` must be in the backend `CORS_ORIGIN` (§8).
