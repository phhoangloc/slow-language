# Backend Project — Repository Structure

> Source: ideas/main.idea.md, ideas/cms.frontend.md, ideas/home.frontend.md · Updated: 2026-12-11

The Backend API lives in `backend/`. Specs and backlog live in the repository-root `docs/`. The repository is **not** a monorepo workspace: `backend/` has its own `package.json`.

## 1. Full repository tree

```text
english/                                  # repository root
├── .claude/                              # Claude Code settings and skills (not part of the app)
├── backend/                              # Backend API sub-application (see §2)
├── cms/                                  # CMS admin web app, Next.js (see §7)
├── home/                                 # Home front-end (public site), Next.js (see §8)
├── docs/
│   ├── spec/                             # the 6 specification files
│   │   ├── product-requirements.md
│   │   ├── functional-design.md
│   │   ├── architecture.md
│   │   ├── repository-structure.md
│   │   ├── development-guidelines.md
│   │   └── glossary.md
│   └── backlog/
│       └── backlog.md                    # epics, stories, tasks
├── ideas/                                # idea files (input to the spec); not app code
│   └── main.idea.md
├── .gitignore                            # root ignore rules (node_modules, dist, .env, logs)
├── README.md                             # project overview and setup (maintained by hand)
└── settings.local.json                   # local Claude settings (not part of the app)
```

## 2. Backend tree (`backend/`)

```text
backend/
├── prisma/
│   └── schema.prisma                     # datasource + generator; no models in the skeleton
├── src/
│   ├── server.ts                         # entry point: load config, build deps, listen, shutdown hooks
│   ├── app.ts                            # createApp(deps): Express app (middlewares, routes, errors)
│   ├── container.ts                      # composition root: builds and wires all dependencies (DI)
│   ├── config/
│   │   ├── env.ts                        # zod schema for .env; exports typed `env`
│   │   └── logger.ts                     # small logger respecting LOG_LEVEL
│   ├── database/
│   │   └── prisma.ts                     # Singleton PrismaClient accessor and disconnect helper
│   ├── routes/
│   │   ├── root.routes.ts                # GET / (mounted at app root, not versioned)
│   │   ├── index.ts                      # API_PREFIX = "/api/v1"; mounts feature routers
│   │   └── health.routes.ts              # GET /health (under /api/v1)
│   ├── controllers/
│   │   ├── root.controller.ts            # RootController.getInfo (GET /)
│   │   └── health.controller.ts          # HealthController.getHealth
│   ├── services/
│   │   └── health.service.ts             # HealthService.getStatus (uses HealthRepository interface)
│   ├── repositories/
│   │   └── health.repository.ts          # HealthRepository interface + PrismaHealthRepository
│   ├── middlewares/
│   │   ├── request-logger.middleware.ts  # morgan wrapper
│   │   ├── not-found.middleware.ts       # 404 for unmatched routes
│   │   └── error.middleware.ts           # maps errors to error envelope
│   ├── errors/
│   │   └── app-error.ts                  # AppError class (statusCode, code, message, details)
│   ├── utils/
│   │   └── api-response.ts               # ok(), created(), error envelope helpers
│   └── types/
│       └── express.d.ts                  # (only if Express type augmentation is needed; optional)
├── tests/                                # outside src/; type-checked by tsconfig.json, not built
│   ├── health.service.test.ts            # unit test with fake repository
│   ├── health.routes.test.ts             # HTTP test of /api/v1/health (fake service/DB)
│   ├── app.test.ts                       # root, 404, error middleware, malformed JSON
│   └── helpers/
│       └── fake-health-repository.ts     # in-memory HealthRepository for tests
├── .env                                  # local only: real local values; never committed, not present in the repo
├── .env.example                          # committed template with placeholders
├── .gitignore                            # backend-specific ignores (dist, coverage, .env)
├── .prettierrc.json                      # Prettier settings
├── .prettierignore
├── eslint.config.mjs                     # ESLint flat config (typescript-eslint)
├── package.json                          # scripts and dependencies
├── package-lock.json
├── tsconfig.json                         # strict TypeScript; includes src/ and tests/; noEmit (typecheck, lint, editors)
├── tsconfig.build.json                   # extends tsconfig.json; include src/ only; rootDir src; outDir dist/
├── vitest.config.ts                      # test runner config
└── README.md                             # backend-only quick start (points to docs/spec/development-guidelines.md)
```

Notes:

- `src/types/` is created only if a type augmentation is needed; otherwise omit it.
- `tests/helpers/` holds fakes shared by tests. Production code never imports from `tests/`.

### 2.1 Files added by the auth and user features

The tree above shows the skeleton. These files were added later, one per row, and are the ones the specs refer to:

| Path                                                                                                                                                  | Purpose                                                                                                                                                                                                                                                                                                                                         | Requirement                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `src/repositories/admin.repository.ts`                                                                                                                | `AdminRepository` interface and `PrismaAdminRepository`                                                                                                                                                                                                                                                                                         | ADMIN-01, FR-22              |
| `src/repositories/user.repository.ts`                                                                                                                 | `UserRepository` interface and `PrismaUserRepository`                                                                                                                                                                                                                                                                                           | USER-01, FR-35               |
| `src/services/auth.service.ts`                                                                                                                        | Admin login and refresh                                                                                                                                                                                                                                                                                                                         | FR-19, FR-23                 |
| `src/services/user.service.ts`                                                                                                                        | Registration, activation, login and refresh for users                                                                                                                                                                                                                                                                                           | FR-36 … FR-40                |
| `src/services/user-token.service.ts`                                                                                                                  | Token service with audience `user`                                                                                                                                                                                                                                                                                                              | UA-13                        |
| `src/services/token.service.ts`                                                                                                                       | `TokenService` interface and `JwtTokenService` (audience from options)                                                                                                                                                                                                                                                                          | FR-20, UA-13                 |
| `src/services/password-hasher.ts`                                                                                                                     | `PasswordHasher` (bcrypt, cost 12) and the dummy hash                                                                                                                                                                                                                                                                                           | NFR-08                       |
| `src/services/mailer.service.ts`                                                                                                                      | `Mailer`, `NodemailerMailer`, `UnconfiguredMailer`                                                                                                                                                                                                                                                                                              | FR-38, NFR-10                |
| `src/services/activation-token.service.ts`                                                                                                            | Signed activation token                                                                                                                                                                                                                                                                                                                         | UA-04                        |
| `src/controllers/auth.controller.ts`                                                                                                                  | `/auth/login`, `/auth/refresh`                                                                                                                                                                                                                                                                                                                  | FR-19, FR-23                 |
| `src/controllers/user.controller.ts`                                                                                                                  | `/users`, `/users/activate`, `/users/login`, `/users/refresh`                                                                                                                                                                                                                                                                                   | FR-36 … FR-40                |
| `src/routes/auth.routes.ts`, `src/routes/user.routes.ts`                                                                                              | Routes under `/api/v1`                                                                                                                                                                                                                                                                                                                          | FR-19, FR-36                 |
| `src/utils/auth-cookies.ts`                                                                                                                           | Cookie setters and the admin cookie names                                                                                                                                                                                                                                                                                                       | AD-07                        |
| `src/utils/user-cookies.ts`                                                                                                                           | User cookie names                                                                                                                                                                                                                                                                                                                               | USER-02                      |
| `prisma/seed.ts`                                                                                                                                      | First admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` (`npm run db:seed`)                                                                                                                                                                                                                                                                         | FR-24                        |
| `src/repositories/profile-change.repository.ts`                                                                                                       | `ProfileChangeRepository` interface and `PrismaProfileChangeRepository` (table `profile_change`)                                                                                                                                                                                                                                                | USER-07, FR-50               |
| `src/services/profile.service.ts`                                                                                                                     | Own profile: view, request a change with a code, confirm                                                                                                                                                                                                                                                                                        | FR-51 … FR-53, UA-14 … UA-17 |
| `src/middlewares/require-user.middleware.ts`                                                                                                          | Guard for `/users/me`: user audience only                                                                                                                                                                                                                                                                                                       | FR-55, UA-19                 |
| `src/controllers/profile.controller.ts`, `src/routes/profile.routes.ts`                                                                               | `/users/me` endpoints                                                                                                                                                                                                                                                                                                                           | FR-51 … FR-53                |
| `src/repositories/file.repository.ts`                                                                                                                 | `FileRepository` interface and `PrismaFileRepository` (table `file`)                                                                                                                                                                                                                                                                            |
| `src/services/file.service.ts`, `src/services/file-storage.ts`                                                                                        | File rules (slug, type, size) and disk storage behind `FileStorage`                                                                                                                                                                                                                                                                             |
| `src/controllers/admin-file.controller.ts`, `src/routes/admin-file.routes.ts`                                                                         | `/admin/files` endpoints with the multer upload                                                                                                                                                                                                                                                                                                 |
| `backend/public/file/`                                                                                                                                | Uploaded files, served at `/file/<name>`; ignored by git                                                                                                                                                                                                                                                                                        |
| `cms/src/app/file/`, `cms/src/components/files/`, `cms/src/lib/files/`, `cms/src/lib/api/files.ts`                                                    | CMS file pages, components, slug preview and API functions                                                                                                                                                                                                                                                                                      |
| `src/services/google-token-verifier.ts`                                                                                                               | Google ID token check for Google login                                                                                                                                                                                                                                                                                                          | FR-42                        |
| `home/src/app/profile/`, `home/src/app/profile/edit/`                                                                                                 | Profile pages                                                                                                                                                                                                                                                                                                                                   | FR-54                        |
| `home/src/components/profile/`, `home/src/lib/profile/`, `home/src/lib/api/profile.ts`                                                                | Profile view, edit form, session loader, API functions                                                                                                                                                                                                                                                                                          | FR-51, FR-54                 |
| `src/repositories/dictation.repository.ts`                                                                                                            | `DictationRepository` interface and `PrismaDictationRepository` (table `dictation`)                                                                                                                                                                                                                                                             | DICTATION-01, FR-76          |
| `src/services/dictation.service.ts`                                                                                                                   | Dictation rules: mp3, size, name, slug, uniqueness; subtitle, storage and rollback                                                                                                                                                                                                                                                              | FR-74, FR-76                 |
| `src/services/subtitle-generator.ts`                                                                                                                  | `SubtitleGenerator`, `GeminiSubtitleGenerator` (REST call) and `UnconfiguredSubtitleGenerator`                                                                                                                                                                                                                                                  | FR-73, FR-75                 |
| `src/services/audio-chunker.ts`                                                                                                                       | `AudioChunker`, `FfmpegAudioChunker` (ffmpeg cuts audio into 10-minute pieces, UA-64)                                                                                                                                                                                                                                                           |
| `src/services/youtube-downloader.ts`                                                                                                                  | `YoutubeDownloader`, `YtDlpDownloader`, `isYoutubeUrl` (yt-dlp downloads YouTube audio, FR-92)                                                                                                                                                                                                                                                  |
| `src/controllers/public-dictation.controller.ts`, `src/routes/dictation-public.routes.ts`                                                             | Public dictation list, page and preview (DICTATION-06, no token)                                                                                                                                                                                                                                                                                |
| `home/src/app/dictation/[slug]/`, `home/src/components/dictation/`, `home/src/lib/dictation/`, `home/src/lib/api/dictation.ts`                        | Home dictation pages: create panel, saved list, dictation page, sentence list (DICTATION-06)                                                                                                                                                                                                                                                    |
| `src/controllers/admin-blog.controller.ts`, `src/routes/admin-blog.routes.ts`, `src/repositories/blog.repository.ts`, `src/services/blog.service.ts` | Blog create and image upload (BLOG-01): controller, routes, repository (table `blog`), service with slug, dictation and image rules | FR-100, FR-101 |
| `src/controllers/admin-dictation.controller.ts`, `src/routes/admin-dictation.routes.ts`                                                               | `/admin/dictations` endpoint                                                                                                                                                                                                                                                                                                                    | FR-74                        |
| `src/middlewares/single-file-upload.middleware.ts`                                                                                                    | Shared multer single-file helper with the 413 `FILE_TOO_LARGE` answer (file and dictation routes)                                                                                                                                                                                                                                               | FR-57, FR-74                 |
| `backend/public/file/dictation/`                                                                                                                      | Dictation mp3 files, served at `/file/dictation/<slug>.mp3`; ignored by git                                                                                                                                                                                                                                                                     | FR-76                        |
| `cms/src/app/blog/new/`, `cms/src/components/blog/`, `cms/src/lib/api/blog.ts` | CMS blog create page, rich-text box (`rich-text-box.tsx`) and create form, and the blog API functions (BLOG-01) | FR-102, FR-103 |
| `cms/src/app/dictation/` (list, `new/`, `[id]/` edit page), `cms/src/components/dictation/`, `cms/src/lib/dictation/`, `cms/src/lib/api/dictation.ts` | CMS dictation pages (list, new, edit), components (play button, edit form), messages, playback, sentence and cue helpers, and API functions; `apiUploadWithProgress` in `cms/src/lib/api/client.ts`; list and play button (`dictation-list.tsx`, `dictation-play-button.tsx`), play-progress helper `cms/src/lib/dictation/playback.ts` (FR-83) | FR-77, FR-78                 |
| `tests/dictation.service.test.ts`, `tests/dictation.routes.test.ts`, `tests/subtitle-generator.test.ts`, `tests/helpers/dictation-fixtures.ts`        | Dictation tests with fakes (no MySQL, no Gemini)                                                                                                                                                                                                                                                                                                | FR-73 … FR-76                |
| `tests/`                                                                                                                                              | Fakes: `fake-admin-repository.ts`, `fake-user-repository.ts`, `fake-mailer.ts`, `fake-profile-change-repository.ts`, `fake-google-verifier.ts`; fixtures: `auth-fixtures.ts`, `user-fixtures.ts`, `admin-user-fixtures.ts`, `http.ts`                                                                                                           | Tests need no database       |

## 3. Folder notes

| Folder              | Purpose                                                       | Rule                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `prisma/`           | Prisma schema and migrations                                  | Only place for DB schema. `migrations/` is created by `prisma migrate`.                                                                                              |
| `src/`              | All application code                                          | Nothing outside `src/` is imported by app code (except config files).                                                                                                |
| `src/config/`       | Configuration loading                                         | The only folder that reads `process.env` (Prisma reads `DATABASE_URL` itself).                                                                                       |
| `src/database/`     | Prisma client singleton (`getPrisma()`, `disconnectPrisma()`) | Only `src/database/` and `src/repositories/` import `@prisma/client`. `src/container.ts` and `src/server.ts` import only `getPrisma()`/`disconnectPrisma()` from it. |
| `src/routes/`       | HTTP route declarations                                       | One `*.routes.ts` file per resource.                                                                                                                                 |
| `src/controllers/`  | HTTP adapters                                                 | One `*.controller.ts` per resource.                                                                                                                                  |
| `src/services/`     | Business logic                                                | One `*.service.ts` per resource.                                                                                                                                     |
| `src/repositories/` | Data access                                                   | One `*.repository.ts` per resource; interface and implementation in the same file for the skeleton.                                                                  |
| `src/middlewares/`  | Express middleware                                            | Global or reusable request middleware.                                                                                                                               |
| `src/errors/`       | Error classes                                                 | Only `AppError` in the skeleton.                                                                                                                                     |
| `src/utils/`        | Small helpers                                                 | No business logic.                                                                                                                                                   |
| `tests/`            | Automated tests                                               | Mirrors `src/` by name (`health.service.ts` → `health.service.test.ts`).                                                                                             |

## 4. Naming conventions

| Item                    | Convention                    | Example                                                                   |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| Folders                 | `kebab-case`                  | `repositories/`                                                           |
| Files                   | `kebab-case` with role suffix | `health.controller.ts`, `error.middleware.ts`, `app-error.ts`             |
| Classes                 | `PascalCase` with role suffix | `HealthController`, `HealthService`, `PrismaHealthRepository`, `AppError` |
| Interfaces              | `PascalCase`, no `I` prefix   | `HealthRepository`                                                        |
| Functions and variables | `camelCase`                   | `getHealth`, `uptimeSeconds`                                              |
| Constants               | `UPPER_SNAKE_CASE`            | `API_PREFIX`                                                              |
| Env variables           | `UPPER_SNAKE_CASE`            | `DATABASE_URL`                                                            |
| Routes                  | `/api/v1/<plural-noun>`       | `/api/v1/health` (singular exception: non-resource endpoint)              |
| JSON fields             | `camelCase`                   | `uptimeSeconds`                                                           |
| Tests                   | `<name>.test.ts` in `tests/`  | `health.routes.test.ts`                                                   |

## 5. Environment files

| File           | Location               | In git?      | Content           |
| -------------- | ---------------------- | ------------ | ----------------- |
| `.env`         | `backend/.env`         | No (ignored) | Real local values |
| `.env.example` | `backend/.env.example` | Yes          | Placeholders only |

Root `.gitignore` already ignores `.env` and `.env.*` except `.env.example`, and `backend/.env`.

## 6. Root files

| File                          | Purpose                                                                    |
| ----------------------------- | -------------------------------------------------------------------------- |
| `.gitignore`                  | Ignores `node_modules/`, `dist/`, `coverage/`, `.env`, logs.               |
| `README.md`                   | Human-facing overview (already exists; not changed by the skeleton build). |
| `docs/spec/`, `docs/backlog/` | Specs and backlog.                                                         |
| `ideas/`                      | Source ideas.                                                              |

No root `package.json` and no root scripts in the skeleton. Backend commands run from `backend/`; CMS commands run from `cms/`.

## 7. CMS tree (`cms/`)

```text
cms/
├── src/
│   ├── app/
│   │   ├── layout.tsx                   # root layout: Noto Sans font, globals.css, AppShell
│   │   ├── globals.css                  # design tokens (Tailwind @theme) and base styles
│   │   ├── favicon.ico
│   │   ├── page.tsx                     # Dashboard page at /
│   │   └── login/
│   │       └── page.tsx                 # sign-in page at /login (FR-25)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── app-shell.tsx            # sidebar + header + main area; renders children only on /login
│   │   │   ├── sidebar.tsx              # navigation, collapse toggle (client component)
│   │   │   └── header.tsx               # page title bar
│   │   ├── ui/
│   │   │   ├── button.tsx               # Button: primary, secondary, ghost
│   │   │   ├── card.tsx                 # Card with kicker, title, body
│   │   │   └── badge.tsx                # Badge: accent, accent-2, neutral, outline
│   │   ├── auth/
│   │   │   └── login-form.tsx           # email and password form (client component)
│   │   └── dashboard/
│   │       ├── backend-status-card.tsx  # FR-14 status card (client component)
│   │       └── content-panel.tsx        # "No data yet" empty panel (FR-18)
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts                # apiRequest(), ApiError, NETWORK_ERROR mapping
│   │   │   ├── auth.ts                  # login(), refresh()
│   │   │   └── health.ts                # getHealth()
│   │   ├── auth/
│   │   │   └── sign-in.ts               # signIn(): maps login outcomes to form messages
│   │   ├── config/
│   │   │   └── env.ts                   # reads and validates NEXT_PUBLIC_API_URL
│   │   └── navigation.ts                # navigation items (Dashboard only)
│   └── types/
│       └── api.ts                       # SuccessEnvelope, ErrorEnvelope, HealthData, AdminSession
├── tests/
│   ├── api-client.test.ts               # unit tests for the API client
│   └── sign-in.test.ts                  # unit tests for the sign-in messages
├── .env.example                         # committed placeholders (NEXT_PUBLIC_API_URL)
├── .env.local                           # local only, git-ignored
├── .gitignore                           # create-next-app defaults (.next, node_modules, .env*) plus !.env.example
├── .prettierignore
├── .prettierrc.json
├── eslint.config.mjs
├── next-env.d.ts                        # generated by Next.js
├── next.config.ts
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

Notes:

- Next.js App Router: a folder in `src/app/` becomes a URL segment only when it holds a `page.tsx`.
- Files are `kebab-case`; components are `PascalCase` exports (`BackendStatusCard`, `LoginForm`).
- The root `.gitignore` already ignores `node_modules/` and `.env.*` (except `.env.example`) at any depth, so `cms/.env.local` is never committed.

## 8. Home tree (`home/`)

```text
home/
├── public/                              # static assets (default Next.js sample images removed)
├── src/
│   ├── app/
│   │   ├── layout.tsx                   # root layout: fonts, globals.css, header and footer
│   │   ├── globals.css                  # design tokens (Tailwind @theme, light and dark) and base styles
│   │   └── page.tsx                     # home page at /: hero and empty content area
│   ├── components/
│   │   ├── layout/
│   │   │   ├── site-header.tsx          # wordmark link and theme toggle
│   │   │   ├── site-footer.tsx          # footer line
│   │   │   └── theme-toggle.tsx         # light/dark toggle (client component)
│   │   ├── home/
│   │   │   ├── hero.tsx                 # kicker, heading, intro (FR-31)
│   │   │   └── content-empty.tsx        # "Nothing at this level yet" panel (FR-32)
│   │   └── ui/
│   │       ├── button.tsx               # Button: primary, secondary, ghost, link
│   │       ├── card.tsx                 # Card: surface with hairline border
│   │       ├── badge.tsx                # Badge: accent, info, neutral
│   │       └── wordmark.tsx             # "slow english." wordmark
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts                # apiRequest(), ApiError, NETWORK_ERROR mapping
│   │   │   └── health.ts                # getHealth()
│   │   └── config/
│   │       └── env.ts                   # reads and validates NEXT_PUBLIC_API_URL
│   └── types/
│       └── api.ts                       # SuccessEnvelope, ErrorEnvelope, HealthData
├── tests/
│   ├── api-client.test.ts               # unit tests for the API client (FR-34)
│   └── env.test.ts                      # unit tests for the config (FR-27)
├── .env.example                         # committed placeholders (NEXT_PUBLIC_API_URL)
├── .env.local                           # local only, git-ignored
├── .gitignore                           # create-next-app defaults (.next, node_modules, .env*)
├── .prettierrc.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs                   # Tailwind v4 PostCSS plugin
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

Notes:

- Naming follows §4 (kebab-case files, PascalCase components, `@/` alias for `src/`).
- No `src/app/` route besides `/` in this release (OQ-08).
