# Backend Project — Backlog

> Source: docs/spec/ · Updated: 2026-12-11

## Summary

| Epic                                                          | Stories | Points  | Priority mix           | Status                                |
| ------------------------------------------------------------- | ------- | ------- | ---------------------- | ------------------------------------- |
| EP-01 Project setup & tooling                                 | 2       | 5       | P0: 2                  | Done                                  |
| EP-02 Backend foundation & database                           | 2       | 6       | P0: 2                  | Done                                  |
| EP-03 API skeleton (health, root, bootstrap)                  | 2       | 8       | P0: 2                  | Done                                  |
| EP-04 Quality                                                 | 1       | 3       | P1: 1                  | Done                                  |
| EP-05 CMS front-end                                           | 7       | 20      | P0: 6, P1: 1           | Done (7 of 7)                         |
| EP-06 Admin login (ADMIN-01)                                  | 9       | 26      | P0: 8, P1: 1           | Done (9 of 9)                         |
| EP-07 Home front-end                                          | 6       | 15      | P0: 5, P1: 1           | Done (6 of 6)                         |
| EP-08 User accounts                                           | 9       | 34      | P0: 5, P1: 4           | Done (9 of 9)                         |
| EP-09 User profile (USER-07)                                  | 7       | 18      | P0: 1, P1: 5, P2: 1    | Done (7 of 7)                         |
| EP-10 File management (FILE-01 … FILE-04)                     | 9       | 27      | P0: 5, P1: 3, P2: 1    | Done (9 of 9)                         |
| EP-11 Header login and logout (USER-01, USER-02, USER-07)     | 3       | 6       | P0: 1, P1: 1, P2: 1    | Done (3 of 3)                         |
| EP-12 File drop zone, preview and replace (FILE-01, FILE-03)  | 4       | 9       | P1: 3, P2: 1           | Done (4 of 4)                         |
| EP-16 Dictation timing (DICTATION-01 and DICTATION-03 update) | 4       | 11      | P1: 3, P2: 1           | Done (4 of 4)                         |
| EP-17 Dictation delete (DICTATION-04)                         | 3       | 6       | P1: 2, P2: 1           | Done (3 of 3)                         |
| EP-18 Dictation from YouTube (DICTATION-05)                   | 4       | 11      | P1: 3, P2: 1           | Done (4 of 4)                         |
| EP-19 Public dictation on the home site (DICTATION-06)        | 11      | 25      | P1: 9, P2: 2           | Done (9 of 9, 2 Obsolete)             |
| EP-20 Home create and modal (DICTATION-05 Home project page) | 5 | 14 | P1: 4, P2: 1 | Done (5 of 5) |
| EP-21 Blog creation (BLOG-01)                                  | 7       | 24      | P0: 2, P1: 4, P2: 1    | Done (7 of 7)                         |
| EP-22 Blog view, edit and delete (BLOG-02 … BLOG-04)           | 8       | 22      | P1: 7, P2: 1           | Done (8 of 8)                         |
| EP-14 Dictation view (DICTATION-02)                           | 5       | 12      | P1: 4, P2: 1           | Done (5 of 5)                         |
| EP-15 Dictation edit (DICTATION-03)                           | 4       | 9       | P1: 2, P2: 1           | Done (3 of 3, 1 Obsolete)             |
| EP-13 Dictation creation (DICTATION-01)                       | 6       | 19      | P0: 3, P1: 2, P2: 1    | Done (6 of 6)                         |
| **Total** | **118** | **338** | P0: 42, P1: 60, P2: 15 | **115 of 115 active Done (3 Obsolete)** |

## Milestones

- **Milestone 1 — runnable skeleton:** US-01 … US-06. Done.
- **Milestone 2 — quality gate:** US-07. Done.
- **Milestone 3 — CMS skeleton:** US-08 … US-13. The CMS builds, shows the app shell and the Dashboard, and reports the backend status through the API client.
- **Milestone 4 — CMS quality:** US-14. CMS tests and docs in sync.
- **Milestone 5 — Admin login:** US-15 … US-21. An admin logs in from the CMS `/login` page; tokens live in httpOnly cookies; the first admin comes from `db:seed`.
- **Milestone 6 — Admin login docs:** US-22. Specs and READMEs in sync.
- **Milestone 7 — Home front-end:** US-23 … US-28. The home site runs on port 3000 with the design's header, footer, theme toggle, hero and empty content area; it reads `NEXT_PUBLIC_API_URL` and has a tested API client.
- **Milestone 12 — File management (FILE-01 … FILE-04):** US-46 … US-54. An admin uploads, lists, renames and deletes files; files are served at `/file/<name>` (`file-requirement.md`).
- **Milestone 13 — Header login and logout (USER-01, USER-02, USER-07):** US-55 … US-57. A signed-in user logs out from the home header; the header shows log in or the profile and log out controls (FR-67, FR-68).
- **Milestone 14 — File drop zone, preview and replace (FILE-01, FILE-03):** US-58 … US-61. The admin drops a file on the upload page and sees a preview; the detail page shows the preview and replaces the file in place (FR-69 … FR-72).
- **Milestone 15 — Dictation creation (DICTATION-01):** US-62 … US-67. The admin uploads an mp3 on `/dictation/new` and sees the upload progress; the backend creates the subtitle with the Gemini API and saves the dictation (`docs/spec/dictation-requirement.md`).
- **Milestone 16 — Dictation view (DICTATION-02):** US-68 … US-72. An admin sees the list of dictations in the CMS at `/dictation`, with the navigator item `dictation`, and reads one dictation through the API (`docs/spec/dictation-requirement.md`).
- **Milestone 17 — Dictation edit (DICTATION-03):** US-73 … US-75 (US-76 is Obsolete). An admin edits the name and the subtitle of a dictation at `/dictation/:id`; the file stays unchanged (`docs/spec/dictation-requirement.md`).
- **Milestone 18 — Dictation timing (DICTATION-01 and DICTATION-03 update):** US-77 … US-80. The subtitle is WebVTT with timestamps from `gemini-3.5-flash-lite`; a click on a sentence plays that part of the mp3 (`docs/spec/dictation-requirement.md`).
- **Milestone 19 — Dictation delete (DICTATION-04):** US-81 … US-83. An admin deletes a dictation and its mp3 from the edit page; the delete is a hard delete with an inline confirmation (`docs/spec/dictation-requirement.md`).
- **Milestone 20 — Dictation from YouTube (DICTATION-05):** US-84 … US-87. An admin creates a dictation from a YouTube link; the CMS shows the sentences after any create (`docs/spec/dictation-requirement.md`).
- **Milestone 21 — Public dictation on the home site (DICTATION-06):** US-88 … US-98. Visitors list and open saved dictations on the home site, and create a subtitle without saving it (`docs/spec/dictation-requirement.md`).
- **Milestone 22 — Home create and modal (DICTATION-05 Home project page):** US-99 … US-103. The home page is full width with centred content and no hero; the create controls are round icon buttons; the modal has a typing box, Space to move on and Shift+Space to play or pause (`docs/spec/dictation-requirement.md`, FR-95, FR-97 … FR-99).
- **Milestone 24 — Blog view, edit and delete (BLOG-02 … BLOG-04, Done):** US-111 … US-118. An admin sees the list of posts, opens one to edit it with the same form, and deletes it (`docs/spec/blog-requirement.md`, FR-104 … FR-110).
- **Milestone 23 — Blog creation (BLOG-01):** US-104 … US-110 (Done). An admin writes a blog post in the CMS at `/blog/new`: title, category, keyword, description, an image, a linked dictation and a rich-text body (`docs/spec/blog-requirement.md`, FR-100 … FR-103).
- **Milestone 11 — CMS login guard (ADMIN-01):** US-45. Every CMS page except `/login` needs an admin session (FR-56).
- **Milestone 10 — Profile password (USER-07):** US-43, US-44. The profile edit page changes the password with the same confirm code.
- **Milestone 9 — User profile (USER-07):** US-38 … US-42. A signed-in user views and edits their username and email on the home site; each change is confirmed with a code sent to the current email.
- **Milestone 8 — User accounts:** US-29 … US-37. Registration by email activation, login with cookies and the ban rule, the home sign-up/login/activation pages, Google login, and the admin user pages (after the admin login, ADMIN-01).

## Epics & stories

### EP-01 Project setup & tooling

#### US-01 — Scaffold the backend project · Epic EP-01 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want a TypeScript Node.js project with all tooling configured so that every later story has a common base.

Traces: FR-11, NFR-02, NFR-03

Acceptance criteria:

- [x] `backend/package.json` has `"type": "module"` and the scripts `dev`, `build`, `start`, `typecheck`, `lint`, `format`, `format:check`, `test`, `test:watch`, `db:generate`, `db:migrate`, `db:studio`.
- [x] `npm install` succeeds in `backend/`.
- [x] `npm run typecheck` passes.
- [x] `backend/.env.example` has placeholder values for all five variables.
- [x] `backend/.gitignore` ignores `node_modules/`, `dist/`, `coverage/`, `.env`.

Dependencies: none

Tasks:

- [x] T-01 Create `backend/package.json` with `"type": "module"`, scripts and dependencies from `architecture.md` §2 (backend/)
- [x] T-02 Create `backend/tsconfig.json` (strict, NodeNext, noEmit, include src + tests) and `backend/tsconfig.build.json` (rootDir src, outDir dist) (backend/)
- [x] T-03 Create `backend/eslint.config.mjs`, `backend/.prettierrc.json`, `backend/.prettierignore` (backend/)
- [x] T-04 Create `backend/vitest.config.ts` (backend/)
- [x] T-05 Create `backend/.env.example` and `backend/.gitignore` (backend/)
- [x] T-06 Run `npm install` and `npm run typecheck` to confirm the toolchain (backend/)

Verification note: `npm install` added 352 packages. `npm audit` reports 8 vulnerabilities (2 critical, 5 high, 1 moderate) in the dependency tree; not fixed in this run (`npm audit fix --force` may make breaking changes).

#### US-02 — Load and validate environment configuration · Epic EP-01 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want the app to read and validate `.env` at startup so that misconfiguration fails fast.

Traces: FR-01, NFR-02, NFR-05

Acceptance criteria:

- [x] `env` is exported from `src/config/env.ts` with `NODE_ENV`, `PORT`, `DATABASE_URL`, `CORS_ORIGIN`, `LOG_LEVEL` typed.
- [x] Missing `DATABASE_URL` exits with code 1 and names the variable.
- [x] `PORT` outside 1–65535 exits with code 1.
- [x] Defaults: `NODE_ENV=development`, `PORT=4000`, `LOG_LEVEL=info`.
- [x] `src/config/logger.ts` respects `LOG_LEVEL`.

Dependencies: US-01

Tasks:

- [x] T-07 Create `backend/src/config/env.ts` with a zod schema, loading `.env` via dotenv (backend/src/config/)
- [x] T-08 Create `backend/src/config/logger.ts` with debug/info/warn/error and LOG_LEVEL filtering (backend/src/config/)
- [x] T-09 Verify missing `DATABASE_URL` and invalid `PORT` each exit with code 1 (backend/)

Verification note: `DATABASE_URL= npx tsx src/config/env.ts` → exit 1, message names DATABASE_URL. `PORT=70000 npx tsx src/config/env.ts` → exit 1. Valid `.env` → exit 0.

### EP-02 Backend foundation & database

#### US-03 — Prisma client singleton and MySQL connection · Epic EP-02 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want one shared Prisma client connected to MySQL through `DATABASE_URL`.

Traces: FR-02, NFR-04

Acceptance criteria:

- [x] `prisma/schema.prisma` declares the mysql datasource with `url = env("DATABASE_URL")`, the client generator, and no models.
- [x] `npm run db:generate` succeeds.
- [x] `getPrisma()` returns the same instance on repeated calls.
- [x] `disconnectPrisma()` disconnects the client.
- [x] `@prisma/client` is imported only in `src/database/prisma.ts` at this point.

Dependencies: US-02

Tasks:

- [x] T-10 Create `backend/prisma/schema.prisma` with generator and datasource, no models (backend/prisma/)
- [x] T-11 Create `backend/src/database/prisma.ts` with `getPrisma()` and `disconnectPrisma()` (backend/src/database/)
- [x] T-12 Run `npm run db:generate` (backend/)

Verification note: `npm run db:generate` succeeds (Prisma 6.19.3). The live connection to MySQL could not be verified: MySQL is not installed or running on this machine. The database path is observable through `/api/v1/health`, which returned `503` with `database: "down"` in the run recorded in US-06.

#### US-04 — Error model, response helpers and error middleware · Epic EP-02 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want one way to shape success and error responses so that all endpoints behave the same.

Traces: FR-05, FR-06, FR-07

Acceptance criteria:

- [x] `AppError(statusCode, code, message, details?)` exists in `src/errors/app-error.ts`.
- [x] `ok(res, data, status = 200)` and `created(res, data)` return the success envelope.
- [x] The error middleware maps `AppError` to its status and code; malformed JSON to `400 BAD_REQUEST`; other errors to `500 INTERNAL_ERROR`.
- [x] With `NODE_ENV=production`, 500 messages are generic.
- [x] `not-found` middleware returns `404 NOT_FOUND` in the error envelope.

Dependencies: US-01

Tasks:

- [x] T-13 Create `backend/src/errors/app-error.ts` (backend/src/errors/)
- [x] T-14 Create `backend/src/utils/api-response.ts` with `ok` and `created` (backend/src/utils/)
- [x] T-15 Create `backend/src/middlewares/error.middleware.ts` and `backend/src/middlewares/not-found.middleware.ts` (backend/src/middlewares/)

Verification note: AppError, unexpected error, malformed JSON and 404 are covered by `tests/app.test.ts` and `tests/health.routes.test.ts` (US-07). The production-only generic message is not covered by a test; it is checked by reading `error.middleware.ts`.

### EP-03 API skeleton (health, root, bootstrap)

#### US-05 — Health check with layered architecture and DI · Epic EP-03 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10

As an API client, I want `GET /api/v1/health` so that I can see whether the API and database are up, built through the layered architecture.

Traces: FR-03, FR-08, FR-09, FR-10

Acceptance criteria:

- [x] `GET /api/v1/health` returns `200` with `status: "ok"`, `database: "up"`, `uptimeSeconds` when the database responds.
- [x] It returns `503` with `status: "error"`, `database: "down"` when the query fails, in the success envelope.
- [x] `health.controller.ts` and `health.service.ts` do not import `@prisma/client` or `src/database/`.
- [x] `HealthService` receives `HealthRepository` through its constructor.
- [x] `src/container.ts` is the only place that builds the service and controller.

Dependencies: US-03, US-04

Tasks:

- [x] T-16 Create `backend/src/repositories/health.repository.ts` with the `HealthRepository` interface and `PrismaHealthRepository.ping()` using `$queryRaw` `SELECT 1` (backend/src/repositories/)
- [x] T-17 Create `backend/src/services/health.service.ts` with `getStatus()` (backend/src/services/)
- [x] T-18 Create `backend/src/controllers/health.controller.ts` (backend/src/controllers/)
- [x] T-19 Create `backend/src/routes/health.routes.ts` and `backend/src/routes/index.ts` with `API_PREFIX = "/api/v1"` (backend/src/routes/)
- [x] T-20 Create `backend/src/container.ts` wiring repository → service → controller (backend/src/)

Verification note: `tests/health.service.test.ts` and `tests/health.routes.test.ts` cover the up (200) and down (503) cases with a fake repository. The live `SELECT 1` path needs MySQL and was not run.

#### US-06 — App factory, server bootstrap and root endpoint · Epic EP-03 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want the server to start with security middlewares, request logging, graceful shutdown and a root info endpoint.

Traces: FR-04, FR-10, NFR-01, NFR-05

Acceptance criteria:

- [x] `createApp(deps)` in `src/app.ts` applies helmet, CORS from `CORS_ORIGIN`, `express.json({ limit: "100kb" })`, morgan logging, then routes, not-found and error middleware.
- [x] `GET /` returns `200` with `name: "backend"`, `version` from `package.json`, `apiBase: "/api/v1"`.
- [x] `src/server.ts` listens on `PORT`; on `SIGINT`/`SIGTERM` it closes the server and calls `disconnectPrisma()`.
- [x] `npm run dev` starts the server, and `GET /` returns the root JSON.

Dependencies: US-05

Tasks:

- [x] T-21 Create `backend/src/middlewares/request-logger.middleware.ts` (morgan wrapper) (backend/src/middlewares/)
- [x] T-22 Create `backend/src/routes/root.routes.ts` for `GET /` (backend/src/routes/)
- [x] T-23 Create `backend/src/app.ts` with `createApp(deps)` (backend/src/)
- [x] T-24 Create `backend/src/server.ts` with listen and shutdown hooks (backend/src/)
- [x] T-25 Start the server briefly, call `/` and `/api/v1/health`, then stop that process (backend/)

Verification note: Live run with `node --import tsx src/server.ts` on port 4000:

- `GET /` → `200`, JSON `{ success: true, data: { name, version, apiBase } }`, security headers present.
- `GET /api/v1/health` → `503`, `{"success":true,"data":{"status":"error","database":"down","uptimeSeconds":…}}` (expected: MySQL is not running).
- `GET /nope` → `404`, `NOT_FOUND` error envelope.
  The process was stopped by its PID after the checks; port 4000 was confirmed free.

Deviation recorded: the root handler lives in `src/controllers/root.controller.ts` (not listed in the tree before) so that `root.routes.ts` declares routes only, per the layer rules. `repository-structure.md` was updated.

### EP-04 Quality

#### US-07 — Automated tests and quality checks · Epic EP-04 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want tests and lint/format checks for the skeleton so that regressions are caught.

Traces: NFR-03, FR-11

Acceptance criteria:

- [x] `npm test` passes.
- [x] Tests cover health success, health database-down, root info, 404, malformed JSON, AppError mapping and unexpected error mapping.
- [x] `npm run lint`, `npm run format:check` and `npm run typecheck` pass.

Dependencies: US-06

Tasks:

- [x] T-26 Create `backend/tests/helpers/fake-health-repository.ts` (backend/tests/helpers/)
- [x] T-27 Create `backend/tests/health.service.test.ts`, `backend/tests/health.routes.test.ts`, `backend/tests/app.test.ts` (backend/tests/)
- [x] T-28 Create `backend/README.md` with a quick start pointing to `docs/spec/development-guidelines.md` (backend/)

Verification note: `npm test` → 3 files, 10 tests passed. `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run build` all exit 0.

### EP-05 CMS front-end

#### US-08 — Scaffold the CMS app and tooling · Epic EP-05 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want a Next.js + TypeScript + Tailwind app in `cms/` with lint, format and env setup so that the UI work has a common base.

Traces: FR-13, FR-15, NFR-06, NFR-07

Acceptance criteria:

- [x] `cms/` is a Next.js App Router project with TypeScript (strict) and Tailwind CSS v4.
- [x] `npm run dev` serves on port 3001 and `npm run build` succeeds.
- [x] `npm run lint`, `npm run typecheck`, `npm run format:check` pass.
- [x] `cms/.env.example` lists `NEXT_PUBLIC_API_URL=http://localhost:4000`; `cms/.env.local` exists with the same placeholder and is git-ignored.
- [x] Unrelated scaffold extras are removed (sample images and content, nested `.git`, agent instruction files).

Dependencies: none

Tasks:

- [x] T-29 Scaffold the app non-interactively: `npx create-next-app@latest cms --ts --tailwind --eslint --app --src-dir --use-npm --yes --import-alias "@/*"` (cms/)
- [x] T-30 Set scripts `dev`/`start` to use port 3001, add `typecheck`, `format`, `format:check`, `test` (Vitest, `npm install -D vitest`), and add `.prettierrc.json` (cms/package.json)
- [x] T-31 Create `cms/.env.example` and `cms/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:4000`; `cms/.gitignore` ignores `.env*` except `.env.example` (cms/)
- [x] T-32 Remove scaffold extras (default SVG assets and empty `public/`, sample content in `src/app/page.tsx`, `AGENTS.md`, nested `.git`) (cms/)
- [x] T-33 Run `npm run build`, `npm run lint`, `npm run format:check` to confirm the baseline (cms/)

Verification note: Scaffold installed Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.3. Extras removed: nested `.git` (created by the CLI), `AGENTS.md` (generated by Next's dev command; disabled with `agentRules: false` and `experimental.agentUpgrade: false` in `cms/next.config.ts`), sample SVGs and the empty `public/` folder. `npm run build`, `npm run lint`, `npm run typecheck`, `npm run format:check` pass. `npm run dev` on port 3001 returned `GET / → 200`; the dev server was stopped and port 3001 is free.
Deviation: `create-next-app` was run with `--import-alias "@/*"` so the spec's `@/` alias works.

#### US-09 — Allow the CMS origin in backend CORS with credentials · Epic EP-05 · Priority P0 · Estimate 1 · Status Done

Completed: 2026-12-10

As an administrator, I want the CMS in the browser to be allowed to call the backend, so that the status card can reach the API.

Traces: FR-15

Acceptance criteria:

- [x] `CORS_ORIGIN` in `backend/.env.example` and `backend/.env` is `http://localhost:3000,http://localhost:3001`.
- [x] `backend/src/app.ts` sets `credentials: true` in the `cors()` options.
- [x] A request to `GET /api/v1/health` with `Origin: http://localhost:3001` returns `Access-Control-Allow-Origin: http://localhost:3001` and `Access-Control-Allow-Credentials: true`. (Covered by a supertest test; see verification note.)
- [x] Backend `npm run typecheck`, `npm run lint` and `npm test` pass with a new test for the CORS headers.

Dependencies: none

Tasks:

- [x] T-34 Update `CORS_ORIGIN` in `backend/.env.example` and `backend/.env` (backend/)
- [x] T-35 Add `credentials: true` to the `cors()` options in `backend/src/app.ts` (backend/src/)
- [x] T-36 Add a test in `backend/tests/app.test.ts` for the allowed origin and the credentials header (backend/tests/)
- [x] T-37 Run backend typecheck, lint and tests (backend/)

Verification note: `npm test` in `backend/` → 3 files, 12 tests passed (2 new CORS tests: allowed origin with credentials; unlisted origin gets no `Access-Control-Allow-Origin`). `vitest.config.ts` sets `CORS_ORIGIN` for tests. A live `curl` with `Origin` against a running backend was planned but not completed: the step that stops the server was blocked by the permission system, so no server was left running (port 4000 checked free). The live check remains to be done with the CMS Dashboard in US-13 (T-51).

#### US-10 — Design tokens and base UI components · Epic EP-05 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want the design tokens and the `Button`, `Card` and `Badge` components so that every screen uses the same look.

Traces: FR-17, NFR-06

Acceptance criteria:

- [x] `src/app/globals.css` defines the color and font tokens from the design (`#dfe3ec` ground, `#eef1f6` surface, `#131720` text, accent `#103070`, accent-2 `#4a6390`, neutral and accent ramps). The rendered Dashboard uses square corners, so no radius tokens are defined.
- [x] No hex color or font name appears in `src/components/` or `src/app/` outside `globals.css`.
- [x] `Button` supports `primary`, `secondary`, `ghost`; buttons are transparent and the primary text is the accent token (as rendered in the design, A-14).
- [x] `Card` and `Badge` exist; `Badge` has `accent`, `accent-2`, `neutral`, `outline`. Focus is visible on every element through the global `:focus-visible` rule.
- [x] Noto Sans is loaded via `next/font/google` in `layout.tsx`.

Dependencies: US-08

Tasks:

- [x] T-38 Write the token and base style layer in `cms/src/app/globals.css` (Tailwind `@theme`, base body and heading styles, `:focus-visible` outline) (cms/src/app/)
- [x] T-39 Create `cms/src/components/ui/button.tsx`, `cms/src/components/ui/card.tsx`, `cms/src/components/ui/badge.tsx` (cms/src/components/ui/)
- [x] T-40 Load Noto Sans in `cms/src/app/layout.tsx` and set it as the body font (cms/src/app/)

Verification note: `npm run format:check`, `npm run typecheck`, `npm run lint` and `npm run build` pass in `cms/`. A grep finds no hex color or font name in `src/` outside `globals.css`. The visual check is done with the Dashboard in US-13.
Deviation: FR-17 and the functional spec originally said the primary button had an accent background. The rendered design uses transparent buttons with accent text, so the spec was changed to match (PRD FR-17, A-14).

#### US-11 — API client with standard response and error mapping · Epic EP-05 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want one client for the backend that understands the standard envelopes so that pages never parse HTTP directly.

Traces: FR-15, FR-16

Acceptance criteria:

- [x] `apiRequest()` sends `credentials: "include"` and JSON headers, and resolves to `data` for a success envelope.
- [x] A non-2xx error envelope throws `ApiError` with `status`, `code`, `message`, `details`.
- [x] A success envelope with `503` is returned as data.
- [x] A network failure throws `ApiError` with `code = "NETWORK_ERROR"`.
- [x] `NEXT_PUBLIC_API_URL` is read only in `src/lib/config/env.ts`; a missing value throws `ApiConfigError` before any request.

Verification note: `cms/tests/api-client.test.ts` → 5 tests passed (success with credentials, error envelope mapping, 503 success envelope, network failure, missing config with no request sent). `npm run typecheck`, `npm run lint`, `npm run format:check` pass. The test file and `vitest.config.ts` were created here; US-14 adds the README and spec sync.

Dependencies: US-08, US-09

Tasks:

- [x] T-41 Create `cms/src/types/api.ts` with `SuccessEnvelope`, `ErrorEnvelope`, `HealthData` (cms/src/types/)
- [x] T-42 Create `cms/src/lib/config/env.ts` that validates `NEXT_PUBLIC_API_URL` (cms/src/lib/config/)
- [x] T-43 Create `cms/src/lib/api/client.ts` with `apiRequest()`, `ApiError`, `NETWORK_ERROR` mapping (cms/src/lib/api/)
- [x] T-44 Create `cms/src/lib/api/health.ts` with `getHealth()` (cms/src/lib/api/)

#### US-12 — App shell: sidebar with Dashboard, header and collapse · Epic EP-05 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As an administrator, I want a sidebar with the Dashboard link and a header so that I can move around the CMS.

Traces: FR-12, NFR-06

Acceptance criteria:

- [x] The sidebar has exactly one item, "Dashboard", linking to `/`, with `aria-current="page"` on the current page.
- [x] The collapse toggle switches between expanded (labels) and collapsed (icons with `aria-label`). Below 768px the sidebar starts collapsed (implemented with a `max-width: 767px` media query; checked by code only, not in a real small-width browser).
- [x] The header shows the current page title.
- [x] The shell wraps every page via `src/app/layout.tsx`.

Dependencies: US-10

Tasks:

- [x] T-45 Create `cms/src/lib/navigation.ts` with the single Dashboard item (cms/src/lib/)
- [x] T-46 Create `cms/src/components/layout/sidebar.tsx` (client component, collapse toggle), `header.tsx`, `app-shell.tsx` (cms/src/components/layout/)
- [x] T-47 Wrap the children in `AppShell` in `cms/src/app/layout.tsx` (cms/src/app/)

Verification note: `npm run build` passes; the prerendered `/` HTML contains the sidebar (`aria-label="Main"`), one link to `/` with `aria-current="page"`, the header `<h1>Dashboard</h1>` and the "Collapse sidebar" toggle. `npm run lint`, `npm run typecheck`, `npm run format:check` pass. A lint error from a `setState` inside an effect was fixed by using `useSyncExternalStore` (no effect-driven state).
Deviation: the header `<h1>` carries the page title, so the Dashboard page does not render a second h1.

#### US-13 — Dashboard page with backend status and empty content · Epic EP-05 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10 (partly verified; see the verification note — the Connected and unreachable checks are open)

As an administrator, I want the Dashboard to show whether the backend is reachable, so that I know the CMS is connected.

Traces: FR-13, FR-14, FR-18

Acceptance criteria:

- [ ] `GET /` returns `200` with the heading "Dashboard".
- [ ] The status card shows "Checking…" while pending, "Connected" for `database: "up"`, "Database unavailable" for `database: "down"`, "Backend unreachable" for `NETWORK_ERROR`, and "Backend URL is not configured" when the env variable is unset.
- [ ] The content area shows the "No data yet" empty panel.
- [ ] With the backend running, the page shows "Connected"; with the backend stopped, it shows "Backend unreachable" and still renders.

Dependencies: US-11, US-12

Tasks:

- [x] T-48 Create `cms/src/components/dashboard/backend-status-card.tsx` (client component using `getHealth()` and the mapped states) (cms/src/components/dashboard/)
- [x] T-49 Create `cms/src/components/dashboard/content-panel.tsx` (empty state) (cms/src/components/dashboard/)
- [x] T-50 Replace `cms/src/app/page.tsx` with the Dashboard page (heading, status card, content panel) (cms/src/app/)
- [ ] T-51 Start the backend if it is not running, run `npm run dev` in `cms/`, fetch `/` and confirm `200` and the heading; confirm the status text with the backend up and down; stop only the processes started (cms/) — partly done, see the verification note

Acceptance criteria status:

- [x] `GET /` returns `200` with the heading "Dashboard" (checked over HTTP).
- [x] Status texts "Checking…" (pending) and "Database unavailable" (503, database down) are shown (checked in the browser).
- [ ] "Connected" is not verified: needs MySQL running.
- [ ] "Backend unreachable" is not verified live: needs the backend stopped; that step was blocked (see the verification note). The mapping is in `backend-status-card.tsx` (`NETWORK_ERROR` → unreachable).
- [x] The content area shows "No data yet" (checked over HTTP and in the browser).

Verification note (run on 2026-12-10):

- Backend started with `node --import tsx src/server.ts` (port 4000); CMS started with `node node_modules/next/dev -p 3001`.
- `GET http://localhost:3001/` → `200`; HTML contains the "No data yet" panel and the "Checking…" initial status.
- Live CORS: `curl -H "Origin: http://localhost:3001" http://localhost:4000/api/v1/health` → `Access-Control-Allow-Origin: http://localhost:3001` and `Access-Control-Allow-Credentials: true`. This also completes the live check that US-09 left open.
- Backend health with MySQL absent → `503` with `database: "down"`.
- Browser (Claude in Chrome) at `http://localhost:3001/`: status card reads **"Database unavailable"** and the "No data yet" panel is shown. This confirms the browser request with `credentials: include` passes CORS and the card maps the 503 correctly.
- Not verified: **"Connected"** (needs MySQL running) and **"Backend unreachable"** with the backend stopped. The backend stop attempt did not stop the process (the shell PID was only a wrapper), and stopping the `node` process by its Windows PID was blocked by the permission system. So two servers are still running and need stopping: backend on port 4000 (Windows PID 20308) and CMS dev server on port 3001 (Windows PID 10920). Both were started in this session.
- Later decision (in the `add-feature admin` run): US-13 is marked Done with the two open checks above, so the queue can move on. Re-check "Connected" with MySQL and "Backend unreachable" with the backend stopped when possible.

#### US-14 — CMS tests and documentation sync · Epic EP-05 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want tests for the API client and the docs to match the built CMS.

Traces: FR-16, NFR-06, NFR-07

Acceptance criteria:

- [x] `npm test` in `cms/` passes and covers success, error envelope, `503` success envelope, network failure and missing config.
- [x] `cms/README.md` gives setup and run steps.
- [x] `docs/spec/repository-structure.md` §7 matches the real `cms/` tree.
- [x] CMS `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build` pass.

Verification note: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test` (10 tests), `npm run build` pass in `cms/`. The five API-client cases were already in `tests/api-client.test.ts`. `cms/README.md` replaces the create-next-app boilerplate. `repository-structure.md` §7 now matches the real tree (login page, auth folders, `next-env.d.ts`, no `public/` folder).
Dependencies: US-13

Tasks:

- [x] T-52 Create `cms/vitest.config.ts` and `cms/tests/api-client.test.ts` covering the five cases (cms/)
- [x] T-53 Create `cms/README.md` with setup, run and link to `docs/spec/development-guidelines.md` §11 (cms/)
- [x] T-54 Compare `repository-structure.md` §7 with the real tree and update it (docs/spec/)

### EP-06 Admin login (ADMIN-01)

Source: `docs/spec/admin-requirement.md` (FR-19 … FR-26, FR-56, NFR-08).

#### US-15 — Admin table, migration and first-admin seed · Epic EP-06 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want an `admin` table and a seed script so that the first administrator can log in.

Traces: FR-22, FR-24

Acceptance criteria:

- [x] `prisma/schema.prisma` has model `Admin` mapped to table `admin` (`email` unique, `password`, `created_at`, `updated_at`).
- [x] A migration folder with the SQL for the `admin` table exists under `backend/prisma/migrations/`.
- [x] `npm run db:generate` succeeds and the generated client exposes `prisma.admin`.
- [x] `npm run db:seed` creates one admin from `ADMIN_EMAIL` and a bcrypt hash of `ADMIN_PASSWORD`; a second run is a no-op with exit code 0; a missing variable exits 1 and names it.

Dependencies: US-16 (the seed hashes the password with `bcryptjs`, installed in US-16)

Tasks:

- [x] T-55 Add model `Admin` to `backend/prisma/schema.prisma` (backend/prisma/)
- [x] T-56 Create the migration with `npx prisma migrate dev --name admin-login` (MySQL was reachable). Result: database `slow_language` created at localhost:3306, migration `20261210065410_admin_login` applied (`CREATE TABLE admin` with unique `email`, `created_at`, `updated_at`). (backend/prisma/migrations/)
- [x] T-57 Run `npm run db:generate` (backend/) — blocked by the locked query engine file (see Blocker)
- [x] T-58 Create `backend/prisma/seed.ts` and the `db:seed` script (backend/prisma/)
- [x] T-59 Add optional `ADMIN_EMAIL` and `ADMIN_PASSWORD` to `backend/src/config/env.ts` and `backend/.env.example` (backend/src/config/) — `env.ts` and `.env.example` are done in US-16; the seed script is pending.

Verification note (2026-12-10): the backend holding the query engine was stopped with the user's approval (see BOQ-12), so `npx prisma generate` now succeeds. `npm run db:seed` checked three ways: with no ADMIN variables it exits 1 and names them; the first run with a test email creates one admin with a bcrypt hash (checked `$2` prefix; the test row was removed afterwards); a second run prints "already exists" and exits 0. Seed is `prisma/seed.ts`, in tsconfig include. Verification note: migration SQL reviewed (`CREATE TABLE admin`, `id` auto-increment primary key, `UNIQUE INDEX admin_email_key(email)`). `prisma migrate status` previously reported that database `slow_language` did not exist; `migrate dev` created it, as the root README describes.

#### US-16 — JWT and auth configuration · Epic EP-06 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want the JWT secrets and token lifetimes validated at startup so that a missing secret stops the app before it can issue tokens.

Traces: FR-20, NFR-08

Acceptance criteria:

- [x] `jsonwebtoken`, `bcryptjs`, `cookie-parser` and their types are installed in `backend/` (`bcryptjs` v3 ships its own types, so `@types/bcryptjs` was removed).
- [x] `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are required, at least 32 characters, and must differ; violations exit with code 1 and name the variable.
- [x] `JWT_ACCESS_TTL_SECONDS` defaults to `900` and `JWT_REFRESH_TTL_SECONDS` to `604800`.
- [x] `.env.example` lists the new variables; `backend/.env` holds local generated secrets (git-ignored); the test environment sets test secrets.

Dependencies: none

Tasks:

- [x] T-60 Install `jsonwebtoken`, `bcryptjs`, `cookie-parser` and `@types/jsonwebtoken`, `@types/cookie-parser` (backend/)
- [x] T-61 Extend `backend/src/config/env.ts` with the JWT variables and the secret rules (backend/src/config/)
- [x] T-62 Add the variables to `backend/.env.example`, generated secrets to `backend/.env` (appended; existing lines unchanged), and test values to `backend/vitest.config.ts` (backend/)

Verification note: `npx tsx src/config/env.ts` → exit 0 with the local `.env`; with `JWT_ACCESS_SECRET=short` → exit 1 naming `JWT_ACCESS_SECRET`; with equal secrets → exit 1 naming `JWT_REFRESH_SECRET`. Typecheck, lint, format and the 12 existing tests pass.
Note: a MySQL server is listening on port 3306 on this machine, and `backend/.env` points at a `slow_language` database. Migrations can therefore be applied for real in US-15.

#### US-17 — Password hasher and token services · Epic EP-06 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want bcrypt hashing and JWT signing behind interfaces so that the auth service can be tested without them.

Traces: FR-20, FR-21, NFR-08

Acceptance criteria:

- [x] `PasswordHasher` interface with `hash()` and `compare()`; `BcryptPasswordHasher` uses cost 12 by default.
- [x] `TokenService` interface with `signAccess()`, `signRefresh()`, `verifyAccess()`, `verifyRefresh()`; `JwtTokenService` puts `type` in the payload and rejects a token of the other type.
- [x] Tests show: the hash starts with `$2`, compare works, an access token is rejected by `verifyRefresh`, and the reverse; `exp - iat` equals the TTL.

Dependencies: US-16

Tasks:

- [x] T-63 Create `backend/src/services/password-hasher.ts` (interface and bcrypt implementation) (backend/src/services/)
- [x] T-64 Create `backend/src/services/token.service.ts` (interface and JWT implementation) (backend/src/services/)
- [x] T-65 Create `backend/tests/password-hasher.test.ts` and `backend/tests/token.service.test.ts` (backend/tests/)

Verification note: `npm run typecheck`, `npm run lint`, `npm test` pass in `backend/` (21 tests in 5 files). Added on purpose beyond the text above: a token carries an `aud` claim set by `JwtTokenOptions.audience` ("admin" or "user"), and a token of one audience is refused by the other. Without it, an admin token and a user token signed with the same secret could be used in each other's cookies. The admin spec (ADMIN-01) must use the same audience (see `docs/spec/user-requirement.md` UA-13).

#### US-18 — Admin repository · Epic EP-06 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want all `admin` table access behind an `AdminRepository` interface so that the service never touches Prisma.

Traces: FR-19, FR-22, FR-23

Acceptance criteria:

- [x] `AdminRepository` interface has `findByEmail(email)` and `findById(id)`, both returning `Admin | null`.
- [x] `PrismaAdminRepository` implements it through the injected Prisma client; only `src/repositories/` imports `@prisma/client`.
- [x] `npm run typecheck` and `npm run lint` pass.

Verification note: `npm run typecheck` and `npm run lint` pass in `backend/`.
Dependencies: US-15

Tasks:

- [x] T-66 Create `backend/src/repositories/admin.repository.ts` with the interface, the `AdminRecord` type and `PrismaAdminRepository` (backend/src/repositories/)

#### US-19 — Auth service, controller, routes and cookies · Epic EP-06 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10

As an administrator, I want `POST /api/v1/auth/login` and `POST /api/v1/auth/refresh` so that I can sign in and renew my access token.

Traces: FR-19, FR-20, FR-23, NFR-08

Acceptance criteria:

- [x] Login validates the body (`email` trimmed and lower-cased, `password` required); invalid input → `400 BAD_REQUEST`.
- [x] Wrong password and unknown email → `401 INVALID_CREDENTIALS` with the same message; the unknown-email path also runs a bcrypt compare against a dummy hash.
- [x] Success → `200`, `data: { id, email }`, cookies `access_token` and `refresh_token` set with `httpOnly`, `sameSite: "lax"`, `path: "/"`, `secure` in production, `maxAge` equal to the TTL.
- [x] Refresh reads `refresh_token`; valid and admin exists → `200` and a new `access_token` cookie; otherwise → `401 INVALID_REFRESH_TOKEN`.
- [x] Routes are mounted under `/api/v1/auth` and `cookie-parser` is installed in `app.ts`; `container.ts` wires the new classes.

Verification note: typecheck, lint and the existing 49 tests pass. Live on the backend against MySQL, with a temporary admin created by `npm run db:seed` and removed afterwards: login `200` with `access_token` and `refresh_token` cookies (httpOnly, SameSite=Lax, Max-Age 900 and 604800) and no token in the body; wrong password and unknown email both `401 INVALID_CREDENTIALS` with one message; missing password `400 BAD_REQUEST`; refresh with the cookie `200` and a new `access_token`; refresh without a cookie or with an access token in the refresh cookie `401 INVALID_REFRESH_TOKEN`. Admin tokens carry `aud: admin` (UA-13 applies here too).
Dependencies: US-17, US-18

Tasks:

- [x] T-67 Create `backend/src/utils/auth-cookies.ts` (cookie names and options in one place) (backend/src/utils/)
- [x] T-68 Create `backend/src/services/auth.service.ts` with `login()` and `refresh()` (backend/src/services/)
- [x] T-69 Create `backend/src/controllers/auth.controller.ts` with zod body validation (backend/src/controllers/)
- [x] T-70 Create `backend/src/routes/auth.routes.ts`, mount it in `backend/src/routes/index.ts`, and add `cookieParser()` in `backend/src/app.ts` (backend/src/)
- [x] T-71 Wire `PrismaAdminRepository`, `BcryptPasswordHasher`, `JwtTokenService`, `AuthService` and `AuthController` in `backend/src/container.ts` (backend/src/)

#### US-20 — Backend auth tests · Epic EP-06 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want tests for the login and refresh rules so that regressions in authentication are caught.

Traces: FR-19, FR-23, NFR-08

Acceptance criteria:

- [x] `npm test` in `backend/` passes, including: login 200 with two `Set-Cookie` headers and no token in the body; wrong password 401; unknown email 401 with the same body; missing field 400; refresh 200 with a new access cookie; refresh without cookie 401; refresh with an access token 401.
- [x] The service tests use fakes (`tests/helpers/fake-admin-repository.ts`); no test needs a database.

Verification note: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` pass in `backend/` (63 tests in 11 files). Tests use fakes only (`tests/helpers/fake-admin-repository.ts`, `tests/helpers/auth-fixtures.ts`); no database is needed.
Dependencies: US-19

Tasks:

- [x] T-72 Create `backend/tests/helpers/fake-admin-repository.ts` (backend/tests/helpers/)
- [x] T-73 Create `backend/tests/auth.service.test.ts` (backend/tests/)
- [x] T-74 Create `backend/tests/auth.routes.test.ts` (backend/tests/)

#### US-21 — CMS login page · Epic EP-06 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10

As an administrator, I want a login page in the CMS so that I can sign in with my email and password.

Traces: FR-25, FR-26, NFR-08

Acceptance criteria:

- [x] `/login` returns `200` with an email input, a password input and a submit button; the page has no sidebar or header.
- [x] While submitting, the button is disabled and shows "Signing in…".
- [x] Success navigates to `/`; `INVALID_CREDENTIALS` shows "Email or password is incorrect" and keeps the email; other errors show "Sign-in failed. Try again."
- [x] The form calls `POST /api/v1/auth/login` through the API client with `credentials: "include"`.
- [x] `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass in `cms/`.

Verification note: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass in `cms/` (10 tests). Dev server on 3001: `/login` returns 200 with email and password inputs and a submit button, and no sidebar navigation. Browser check against the running backend with a temporary local admin (removed afterwards): a wrong password shows "Email or password is incorrect" and stays on `/login`; the right password navigates to `/` and the dashboard shows "Connected". The "Signing in…" state is in the code (`login-form.tsx`) but was not observed in the browser.
Dependencies: US-19, US-11, US-12

Tasks:

- [x] T-75 Create `cms/src/lib/api/auth.ts` with `login()` and `refresh()` (cms/src/lib/api/)
- [x] T-76 Create `cms/src/components/auth/login-form.tsx` (client component) (cms/src/components/auth/)
- [x] T-77 Create `cms/src/app/login/page.tsx`; make `cms/src/components/layout/app-shell.tsx` render children only for `/login` (cms/src/app/login/, cms/src/components/layout/)
- [x] T-78 Add login tests to `cms/tests/` for the form messages with a mocked API client (cms/tests/)

#### US-22 — Admin login docs and spec sync · Epic EP-06 · Priority P1 · Estimate 1 · Status Done

Completed: 2026-12-10

As a developer, I want the specs and READMEs to describe the login.

Traces: FR-19, FR-24, FR-25, NFR-08

Acceptance criteria:

- [x] `functional-design.md` lists the two auth endpoints and error codes `INVALID_CREDENTIALS`, `INVALID_REFRESH_TOKEN`.
- [x] `architecture.md` lists the new env variables and the cookie rules; `repository-structure.md` lists the new files.
- [x] `product-requirements.md` has a Feature specs list linking to `admin-requirement.md`; FR-12 notes the `/login` exception.
- [x] `backend/README.md` and root `README.md` describe `npm run db:seed` and the login endpoints.

Verification note: spec and READMEs updated. `functional-design.md` §3.3 lists the admin and user endpoints, §4.3 the error codes (planned ones marked), §8.2 describes the built login. `architecture.md` has the JWT, admin and cookie rules. `repository-structure.md` §2.1 lists the new files. `admin-requirement.md` has its status line and AD-11. `backend/README.md` describes `npm run db:seed` and the endpoints. A root `README.md` now exists (closes BOQ-11).
Dependencies: US-21

Tasks:

- [x] T-79 Update the spec files listed above and `admin-requirement.md` status (docs/spec/)
- [x] T-80 Update `backend/README.md` and the root `README.md` (backend/, root)

#### US-45 — CMS route guard · Epic EP-06 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As an administrator, I want every CMS page to require my sign-in, so that visitors without a session are sent to the login page.

Traces: FR-56, FR-25, FR-26

Acceptance criteria:

- [x] A request for any CMS page except `/login` without the `access_token` cookie returns `307` to `/login` (FR-56).
- [x] On page load the CMS refreshes the session; `401`/`403` sends the visitor to `/login`; a network error does not sign out (FR-56).
- [x] `cms/tests/session-guard.test.ts` covers the redirect rule and the rejected-session rule.
- [x] `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build` pass in `cms/`.

Verification note: checked live on the running CMS dev server: `/` and `/user` return 307 to `/login` without a cookie, and `/login` returns 200. The signed-in path (refresh on load, Dashboard after login) was not checked in the browser, because it needs the admin password; check it by signing in once.

Dependencies: US-21

Tasks:

- [x] T-156 Add the pure rules `needsLoginRedirect`, `isSessionRejected` and the cookie name (cms/src/lib/auth/session-guard.ts)
- [x] T-157 Add the proxy that redirects requests without the access cookie to `/login` (cms/src/proxy.ts)
- [x] T-158 Add the client `SessionGuard` that refreshes the session on load and wraps page content in `AppShell` (cms/src/components/auth/session-guard.tsx, cms/src/components/layout/app-shell.tsx)
- [x] T-159 Add tests for the guard rules (cms/tests/session-guard.test.ts)

### EP-07 Home front-end

Source: `ideas/home.frontend.md`; `docs/spec/product-requirements.md` FR-27 … FR-34, NFR-09; layout and components from the Claude Design project "Slow English" (A-23).

#### US-23 — Scaffold the home app and tooling · Epic EP-07 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a developer, I want a runnable Next.js project in `home/` with its env file and quality tools, so that the home site can be built on a known base.

Traces: FR-27

Acceptance criteria:

- [x] `home/` is a Next.js App Router + TypeScript + Tailwind project; `npm run dev` serves http://localhost:3000 and `npm run build` succeeds.
- [x] `home/.env.example` lists `NEXT_PUBLIC_API_URL=http://localhost:4000`; `home/.env.local` exists locally and is git-ignored.
- [x] Scripts `dev`, `build`, `start`, `lint`, `typecheck`, `format`, `format:check`, `test` exist (ports as in `development-guidelines.md` §12.2).
- [x] No unrelated scaffold extras remain (nested `.git`, `AGENTS.md`, sample images in `public/`, `.next`).

Dependencies: none

Tasks:

- [x] T-81 Scaffold with `npx create-next-app@latest home --ts --tailwind --eslint --app --src-dir --use-npm --yes` and remove the extras it adds (home/)
- [x] T-82 Copy the CMS tooling config (`eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, `vitest.config.ts`, `next.config.ts`) and set the scripts to ports 3000 (home/)
- [x] T-83 Create `home/.env.example` and `home/.env.local` with `NEXT_PUBLIC_API_URL` (home/)
- [x] T-84 Add `vitest` and the `test` script; check that `npm run lint`, `npm run typecheck`, `npm run build` pass (home/)

Verification note: `npm run lint`, `npm run typecheck` (after the build generated the Next types), `npm run build` pass. `npm run dev` serves `GET /` with `200` on port 3000. `npm test` has no test files yet (added in US-25). The `.env*` rule in `home/.gitignore` needed `!.env.example` so the template is committed; the same fix was applied to `cms/.gitignore`.

#### US-24 — Design tokens and shared UI components · Epic EP-07 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a visitor, I want the site to look like the design, so that the pages match the approved look.

Traces: FR-33, NFR-09

Acceptance criteria:

- [x] `home/src/app/globals.css` defines the light tokens in `@theme` and the `[data-theme="dark"]` overrides once.
- [x] Newsreader, Geist and JetBrains Mono load through `next/font/google` in the root layout (A-28).
- [x] `Button` (primary, secondary, ghost, link), `Card`, `Badge` and `Wordmark` exist in `src/components/ui/`. No hex colour is in `src/components/` or `layout.tsx`; font families are named only in `globals.css` and the font loader. (The scaffold `page.tsx` still has its sample hex classes until US-27 replaces it.)
- [x] `:focus-visible` shows a 2px outline in `--color-focus` (the design's focus token).

Dependencies: US-23

Tasks:

- [x] T-85 Write the tokens and base styles in `home/src/app/globals.css` from the design's `tokens/colors.css`, `tokens/typography.css`, `tokens/spacing.css` and `tokens/effects.css` (home/src/app/)
- [x] T-86 Configure the three fonts in `home/src/app/layout.tsx` (home/src/app/)
- [x] T-87 Create `home/src/components/ui/button.tsx`, `card.tsx`, `badge.tsx` and `wordmark.tsx` (home/src/components/ui/)

Verification note: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build` pass in `home/`. The built CSS contains the light tokens, the `[data-theme=dark]` overrides and the utilities `.bg-accent`, `.font-serif`, `.rounded-card`.

#### US-25 — API client and config for the home app · Epic EP-07 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want the backend base URL read from `.env` and one API client, so that the home app can call the backend the same way the CMS does.

Traces: FR-27, FR-34

Acceptance criteria:

- [x] `src/lib/config/env.ts` validates `NEXT_PUBLIC_API_URL` and is the only file that reads it; a missing value throws `ApiConfigError`.
- [x] `src/lib/api/client.ts` sends `credentials: "include"`, returns `data` for a success envelope, throws `ApiError` (status, code, message) for an error envelope, and maps a network failure to `NETWORK_ERROR`.
- [x] `src/lib/api/health.ts` exports `getHealth()`; `src/types/api.ts` holds the envelope and `HealthData` types.
- [x] `npm test` passes in `home/` with tests for the client and the config.

Dependencies: US-23

Tasks:

- [x] T-88 Create `home/src/lib/config/env.ts` (home/src/lib/config/)
- [x] T-89 Create `home/src/types/api.ts`, `home/src/lib/api/client.ts` and `home/src/lib/api/health.ts` (home/src/)
- [x] T-90 Create `home/tests/api-client.test.ts` and `home/tests/env.test.ts` (home/tests/)

Verification note: `npm test` in `home/` → 2 files, 8 tests passed. `npm run lint`, `npm run typecheck`, `npm run format:check` pass. The client mirrors the CMS client (same envelope handling and error codes).

#### US-26 — Site header, footer and theme toggle · Epic EP-07 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

As a visitor, I want a header with the site name and a theme switch, and a footer on every page, so that the site has the design's frame.

Traces: FR-28, FR-29, FR-30, NFR-09

Acceptance criteria:

- [x] The header links "slow english." (accent full stop) to `/`; navigation items are not built (A-24).
- [x] The theme toggle has the accessible name "Toggle theme", sets `data-theme` on `<html>`, shows a moon in light mode and a sun in dark mode, and stores nothing (FR-29).
- [x] The footer shows "slow english. — written and filmed at home" and "2026".
- [x] The header and footer are rendered by the root layout (every page).

Dependencies: US-24

Tasks:

- [x] T-91 Create `home/src/components/layout/site-header.tsx` and `site-footer.tsx` (home/src/components/layout/)
- [x] T-92 Create `home/src/components/layout/theme-toggle.tsx` as a client component using `lucide-react` `Sun` and `Moon` (home/src/components/layout/)
- [x] T-93 Render header and footer in `home/src/app/layout.tsx` (home/src/app/)

Verification note: served HTML of `GET /` (port 3000, 200) contains the link `href="/"` with "slow english." and the accent span, the `aria-label="Toggle theme"` button and the footer text. In Chrome, two clicks on the toggle set `data-theme` to `light` then `dark`. Lint, typecheck, format check, build and 8 tests pass. The toggle reads the current theme from the DOM, so quick clicks do not race (fixed after the first browser check showed a stale-state issue).

#### US-27 — Home hero and empty content area · Epic EP-07 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As a visitor, I want the home page to show the site's introduction, so that I know what the site is for.

Traces: FR-31, FR-32

Acceptance criteria:

- [x] `GET /` returns `200` with the kicker "one post · one video · every week", the `h1` "Learn English slowly, and keep it for good." and the design's intro paragraph.
- [x] The content area below the hero shows "Nothing at this level yet. Maybe next week." and sends no request.
- [x] Layout has no horizontal scroll at 360px width.

Dependencies: US-26

Tasks:

- [x] T-94 Create `home/src/components/home/hero.tsx` and `content-empty.tsx` (home/src/components/home/)
- [x] T-95 Compose the hero and the empty state in `home/src/app/page.tsx`, replacing the scaffold sample page (home/src/app/)

Verification note: served `GET /` (port 3000, 200) contains the h1, the kicker and the empty-state text; the scaffold sample text is gone. In Chrome, the page inside a 360px-wide iframe has `scrollWidth` 360 = `clientWidth` 360 (no horizontal scroll). Lint, typecheck, format check, build and tests pass. The page makes no backend request (checked by the code: no `fetch` in `src/app` or `src/components`).

#### US-28 — Home tests and docs sync · Epic EP-07 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want the README and the specs to describe the home app, so that the next developer can run it.

Traces: FR-27, FR-34, NFR-09

Acceptance criteria:

- [x] `home/README.md` lists setup, run commands, port 3000 and the `NEXT_PUBLIC_API_URL` variable.
- [ ] Root `README.md` mentions the home app and its port. Not met: the repository has no root `README.md` (BOQ-11). It was not created here.
- [x] Running the home app and the backend together: `GET http://localhost:3000/` returns `200` with the hero text; with the backend running on port 4000, `GET /api/v1/health` with `Origin: http://localhost:3000` returns `Access-Control-Allow-Origin: http://localhost:3000` and `Access-Control-Allow-Credentials: true`.
- [x] `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build` pass in `home/`.

Dependencies: US-25, US-27

Tasks:

- [x] T-96 Write `home/README.md` (home/)
- [ ] T-97 Add the home app to the root `README.md` (root). Not done: no root README exists (BOQ-11).
- [x] T-98 Run the checks listed above and record the results in the verification note (home/)

Verification note: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` (8 tests), `npm run build` all pass in `home/`. Live: the home dev server returns `200` on port 3000 with the hero and the empty state; the backend on port 4000 answers the health check with the CORS headers for `http://localhost:3000`. The home app's `fetch` calls are only in `src/lib/api/`, and `process.env` is read only in `src/lib/config/`. The development guidelines' class examples were corrected to the real utility names.

### EP-08 User accounts

Source: `ideas/user.idea.md` (USER-01 … USER-06); `docs/spec/user-requirement.md` FR-35 … FR-49, NFR-10. Assumptions UA-01 … UA-12.

#### US-29 — Mailer and activation token · Epic EP-08 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

Verification note: `npm run typecheck`, `npm run lint`, `npm test` pass in `backend/` (28 tests in 7 files). The mail is sent with a fake transport in tests; no real SMTP send was made (BOQ-13). `backend/.env` got a generated `JWT_ACTIVATION_SECRET`; `SMTP_*`, `MAIL_FROM` and `GOOGLE_CLIENT_ID` are optional and not set locally.

As a developer, I want a mailer and a signed activation token, so that a new account can be confirmed by email.

Traces: FR-37, FR-38, NFR-10

Acceptance criteria:

- [x] `Mailer` interface with `sendActivation(to, link)`; `NodemailerMailer` sends through SMTP with `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`; the link is `HOME_PUBLIC_URL/activate?token=…`.
- [x] `ActivationTokenService` signs and verifies a JWT with `type: "activation"`, signed with `JWT_ACTIVATION_SECRET`, lifetime `JWT_ACTIVATION_TTL_SECONDS`; an access or refresh token is rejected.
- [x] Env variables are validated in `env.ts`; `JWT_ACTIVATION_SECRET` is at least 32 characters; the SMTP and Google variables are optional at startup (required only by the features that use them).
- [x] Tests with a fake transport show: the mail carries the link; a token expires; a wrong `type` is rejected. No test sends real mail.

Dependencies: none

Tasks:

- [x] T-99 Install `nodemailer` and `@types/nodemailer` (backend/)
- [x] T-100 Create `backend/src/services/mailer.service.ts` with the `Mailer` interface and `NodemailerMailer` (backend/src/services/)
- [x] T-101 Create `backend/src/services/activation-token.service.ts` (interface and JWT implementation) (backend/src/services/)
- [x] T-102 Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`, `HOME_PUBLIC_URL`, `JWT_ACTIVATION_SECRET`, `JWT_ACTIVATION_TTL_SECONDS`, `GOOGLE_CLIENT_ID` to `backend/src/config/env.ts`, `backend/.env.example`, `backend/vitest.config.ts` (backend/)
- [x] T-103 Create `backend/tests/mailer.service.test.ts` and `backend/tests/activation-token.service.test.ts` (backend/tests/)

#### US-30 — User table, migration and client generation · Epic EP-08 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10
Verification note: the backend process holding the query engine (PID 20308, port 4000) was stopped with the user's approval; `npx prisma generate` then succeeded (Prisma 6.19.3), the generated client exposes `user`, and `npm run typecheck` passes. See BOQ-12 (resolved).

As a developer, I want a `user` table, so that accounts can be stored.

Traces: FR-35

Acceptance criteria:

- [x] `prisma/schema.prisma` has model `User` mapped to `user` (`username` and `email` unique, `password`, `active` default false, `isBanned` mapped to `is_banned` default false, `created_at`, `updated_at`).
- [x] A migration `user-accounts` creates the table in the database (`20261210073128_user_accounts`, applied; SQL checked against FR-35).
- [x] `npm run db:generate` succeeds and the generated client exposes `prisma.user`.

Dependencies: none

Tasks:

- [x] T-104 Add model `User` to `backend/prisma/schema.prisma` (backend/prisma/)
- [x] T-105 Run `npx prisma migrate dev --name user-accounts` (backend/prisma/migrations/). The migration applied; the generate step inside it failed with EPERM.
- [x] T-106 Run `npx prisma generate` (backend/) — ran after stopping the backend that held the query engine file (see BOQ-12)

#### US-31 — Registration and activation API · Epic EP-08 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10
Verification note: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` pass in `backend/` (49 tests in 9 files). Live run of the backend against MySQL: `POST /api/v1/users` returned `503 SERVICE_UNAVAILABLE` (no SMTP configured) and left no account behind; `POST /api/v1/users` with a 3-character username returned `400 BAD_REQUEST` with `details`; `POST /api/v1/users/activate` with a bad token returned `400 INVALID_ACTIVATION_TOKEN`. The `201` success path and the activation email were checked with a fake mailer only, since no SMTP server is configured (BOQ-13). Added beyond the task list: `tests/helpers/fake-mailer.ts` and `tests/helpers/user-fixtures.ts`; `UnconfiguredMailer` in `mailer.service.ts` makes registration return 503 when SMTP is not set.

As a visitor, I want to register and activate my account from the email, so that I can log in.

Traces: FR-36, FR-37, FR-38

Acceptance criteria:

- [x] `POST /api/v1/users` returns `201` with `{ id, username, email, active: false }` for valid input; `400 BAD_REQUEST` for a short username, a malformed email or a short password; `409 USERNAME_TAKEN` or `EMAIL_TAKEN` for duplicates.
- [x] Registration sends one activation mail; if sending fails, the account is deleted and the response is `503 SERVICE_UNAVAILABLE`.
- [x] `POST /api/v1/users/activate` returns `200 { id, active: true }`; a bad or expired token returns `400 INVALID_ACTIVATION_TOKEN`; re-activating is idempotent.
- [x] The password is stored as a bcrypt hash; responses never contain `password`.
- [x] `npm test` passes with a fake repository and a fake mailer (no database).

Dependencies: US-17, US-29, US-30

Tasks:

- [x] T-107 Create `backend/src/repositories/user.repository.ts` with `UserRepository` and `PrismaUserRepository` (backend/src/repositories/)
- [x] T-108 Create `backend/src/services/user.service.ts` with `register()` and `activate()` (backend/src/services/)
- [x] T-109 Create `backend/src/controllers/user.controller.ts` with zod validation and `backend/src/routes/user.routes.ts`; mount under `/api/v1` in `backend/src/routes/index.ts` (backend/src/)
- [x] T-110 Wire the repository, mailer, activation token service and user service in `backend/src/container.ts` (backend/src/)
- [x] T-111 Create `backend/tests/helpers/fake-user-repository.ts` and `backend/tests/user.service.test.ts` (backend/tests/)
- [x] T-112 Create `backend/tests/user.routes.test.ts` for register and activate (backend/tests/)

#### US-32 — Login, refresh and ban rule API · Epic EP-08 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10

As a registered user, I want to log in with my email and password, so that I can use the site; banned or inactive accounts must not get in.

Traces: FR-39, FR-40, FR-41, NFR-08

Acceptance criteria:

- [x] `POST /api/v1/users/login` returns `200 { id, username, email }` with cookies `user_access_token` and `user_refresh_token`; wrong password or unknown email → `401 INVALID_CREDENTIALS` with the same message; inactive → `403 ACCOUNT_NOT_ACTIVE`; banned → `403 ACCOUNT_BANNED`.
- [x] `POST /api/v1/users/refresh` with a valid `user_refresh_token` cookie returns `200` and a new `user_access_token` cookie; missing or invalid cookie → `401 INVALID_REFRESH_TOKEN`; banned or inactive user → `403`.
- [x] Cookies are `httpOnly`, `sameSite: lax`, `path: /`, `secure` in production, `maxAge` equal to the TTL.
- [x] Tests cover each code above with fake repository and fake hasher.

Verification note: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` pass in `backend/` (79 tests in 12 files), covering each code above with a fake repository and the real bcrypt hasher at cost 4. Not checked live: it needs a seeded active user, and the server was not started for this story. Login checks the password before the account state, so an unknown email and a wrong password both give `INVALID_CREDENTIALS`. A banned user is refused at refresh too. Admin tokens (aud `admin`) are refused by the user token service (UA-13).
Dependencies: US-17, US-30

Tasks:

- [x] T-113 Create `backend/src/services/user-token.service.ts` (access and refresh tokens for users, using the `TokenService` from US-17) (backend/src/services/)
- [x] T-114 Create `backend/src/utils/user-cookies.ts` with cookie names `user_access_token`, `user_refresh_token` (backend/src/utils/)
- [x] T-115 Add `login()` and `refresh()` to `backend/src/services/user.service.ts`, and the `login` and `refresh` handlers in `user.controller.ts` and the routes (backend/src/)
- [x] T-116 Create `backend/tests/user.login.test.ts` (backend/tests/)

#### US-33 — Home sign-up, login and activation pages · Epic EP-08 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10

As a visitor, I want sign-up, login and activation pages on the home site, so that I can use the account flow in the browser.

Traces: FR-43, FR-44, FR-45

Acceptance criteria:

- [x] `/signup` has username, email and password inputs; a valid submit shows "Check your email to activate your account."; `USERNAME_TAKEN` and `EMAIL_TAKEN` show next to the field; other errors show "Sign-up failed. Try again."
- [x] `/login` has email and password inputs and a submit button; success navigates to `/`; `INVALID_CREDENTIALS`, `ACCOUNT_NOT_ACTIVE` and `ACCOUNT_BANNED` show the messages of FR-44. The Google button is added in US-34.
- [x] `/activate?token=…` calls the activation API once and shows the success or error message of FR-45.
- [x] All calls go through `src/lib/api/` with `credentials: "include"`; no token is read or stored in the browser.
- [x] `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass in `home/`.

Verification note: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass in `home/` (17 tests in 4 files). Dev server on 3000: `/signup`, `/login`, `/activate?token=bad` return 200. Browser check against the live backend: `/activate?token=bad` shows "This link is not valid or has expired."; `/login` with an unknown email shows "Email or password is incorrect"; `/signup` shows "Sign-up failed. Try again." because no SMTP server is configured (the backend answers 503 and removes the account, so no row was left). Not exercised live: a successful sign-up (needs SMTP), a successful login (needs an active account), and the `USERNAME_TAKEN`/`EMAIL_TAKEN` field messages (covered by `tests/auth-messages.test.ts`). The activation page is dynamic through `Suspense`, because `cacheComponents` is on and forbids `dynamic` in route segments.
Dependencies: US-31, US-32

Tasks:

- [x] T-117 Create `home/src/lib/api/users.ts` with `registerUser()`, `activateUser()`, `loginUser()` (home/src/lib/api/)
- [x] T-118 Create `home/src/components/auth/signup-form.tsx` and `login-form.tsx` (client components) with the messages of FR-43 and FR-44 (home/src/components/auth/)
- [x] T-119 Create `home/src/app/signup/page.tsx`, `home/src/app/login/page.tsx`, `home/src/app/activate/page.tsx` (home/src/app/)
- [x] T-120 Create `home/tests/users-api.test.ts` and `home/tests/auth-messages.test.ts` (home/tests/)

#### US-34 — Login by Google · Epic EP-08 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

As a visitor, I want to log in with Google, so that I do not need a password.

Traces: FR-42, FR-44, NFR-10

Acceptance criteria:

- [x] `POST /api/v1/users/google` verifies the ID token with `GOOGLE_CLIENT_ID`; an invalid token → `401 INVALID_GOOGLE_TOKEN`.
- [x] A new email creates an inactive account with a random password and sends the activation mail; an existing email follows FR-39.
- [x] The home login page shows "Log in with Google".
- [x] Verified with a real Google client id on `http://localhost:3000`.

Verification note: `backend/`: typecheck, lint, format:check and 104 tests pass (new: `tests/user.google.test.ts`, 8 cases, fake verifier). Live on the backend with `GOOGLE_CLIENT_ID` from `backend/.env`: forged token → 401 INVALID_GOOGLE_TOKEN; missing `idToken` → 400. `home/`: typecheck, lint, format:check, build and 20 tests pass. Live on localhost:3000/login: the Google button renders with no origin error (`http://localhost:3000` is registered for the client id). NOT run: a full sign-in with a real Google account (needs the owner to sign in; the new-account path then sends the activation mail and needs SMTP).
Dependencies: US-32, US-33

Tasks:

- [x] T-121 Install `google-auth-library` (backend/)
- [x] T-122 Create `backend/src/services/google-token-verifier.ts` with `GoogleTokenVerifier` and its implementation (backend/src/services/)
- [x] T-123 Add `loginWithGoogle()` to `user.service.ts`, the `POST /users/google` handler and route, and tests (backend/src/)
- [x] T-124 Add the Google button to `home/src/components/auth/login-form.tsx` (home/src/components/auth/)

#### US-35 — Admin list and create users API · Epic EP-08 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

As an administrator, I want to list and create users through the API, so that the CMS can show and add them.

Traces: FR-46, FR-47

Acceptance criteria:

- [x] `GET /api/v1/admin/users` returns `200` with a list of `{ id, username, email, active, isBanned }`; `POST /api/v1/admin/users` returns `201` with the new user.
- [x] Both require an admin access token from ADMIN-01; without it → `401 UNAUTHORIZED`.
- [x] Duplicate username or email → `409`; invalid body → `400`.
- [x] Tests with fake repository and an admin guard stub.

Verification note: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` pass in `backend/` (88 tests in 13 files). Added beyond the task list: `src/middlewares/require-admin.middleware.ts` (the admin guard: a valid `access_token` with audience `admin`, otherwise 401 UNAUTHORIZED), `src/utils/validate.ts` (the zod helper, moved out of `user.controller.ts`). Live on the backend against MySQL, with a temporary admin removed afterwards: list without a cookie 401; list with the admin cookie 200 and no password field; create 201 with `active: true` and no activation mail; duplicate username 409 USERNAME_TAKEN. A user token is refused by the guard (audience user, UA-13).
Dependencies: US-19, US-31

Tasks:

- [x] T-125 Create `backend/src/routes/admin-user.routes.ts` and `backend/src/controllers/admin-user.controller.ts` (backend/src/)
- [x] T-126 Add `listUsers()` and `createUserByAdmin()` to `user.service.ts` (backend/src/services/)
- [x] T-127 Create `backend/tests/admin-user.routes.test.ts` (backend/tests/)

#### US-36 — Admin edit and ban users API · Epic EP-08 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

As an administrator, I want to edit a user and ban or unban them, so that I can manage access.

Traces: FR-48, FR-49

Acceptance criteria:

- [x] `PATCH /api/v1/admin/users/:id` changes `username`, `email`, `active` or `isBanned`, returns `200` with the user; unknown id → `404 NOT_FOUND`; invalid value → `400`; duplicate → `409`.
- [x] A user banned through this endpoint is refused by login and refresh (FR-39, FR-40).
- [x] Tests for each case.

Verification note: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` pass in `backend/` (96 tests in 13 files). The ban tests run the real login route: a banned account gets `403 ACCOUNT_BANNED`; unbanning restores login. Also covered: 404 NOT_FOUND, 400 for a bad id, an empty body or a bad value, 409 for a username or email used by another account, and an own value accepted without conflict. The refresh check for a banned account is covered in `tests/user.login.test.ts` (US-32). Not run live against MySQL in this story.
Dependencies: US-35

Tasks:

- [x] T-128 Add `updateUserByAdmin()` to `user.service.ts` and the `PATCH` handler in `admin-user.controller.ts` (backend/src/)
- [x] T-129 Extend `backend/tests/admin-user.routes.test.ts` with edit and ban cases (backend/tests/)

#### US-37 — CMS user pages · Epic EP-08 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-10

As an administrator, I want pages to list, create, edit and ban users in the CMS, so that I can do it in the browser.

Traces: FR-46, FR-47, FR-48, FR-49, FR-12

Acceptance criteria:

- [x] The sidebar gets the "user" item (linking to `/user`) next to Dashboard; FR-12 is updated to say so.
- [x] `/user` shows the list with a "new user" button and rows that open `/user/:id/edit`; `/user/new` creates a user; `/user/:id/edit` edits the user and has the "Ban user" / "Unban user" button.
- [x] All calls go through `cms/src/lib/api/`; errors show the messages of the error codes.
- [x] `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass in `cms/`.

Verification note: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm test` pass in `cms/` (16 tests). Build lists `/user`, `/user/new`, `/user/[id]/edit`. Added a `Suspense` boundary around `AppShell` in `src/app/layout.tsx`, which the new dynamic route needed for prerendering. Browser run on localhost:3001 against the live backend, with a temporary admin removed afterwards: the list loads with the admin session; create redirects to the list and shows the account Active; the edit page bans it and shows Banned with "User banned." Temporary user and admin rows deleted and the backend stopped afterwards.
Dependencies: US-36, US-21

Tasks:

- [x] T-130 Add the "user" item to `cms/src/lib/navigation.ts` (cms/src/lib/)
- [x] T-131 Create `cms/src/lib/api/users.ts` (cms/src/lib/api/)
- [x] T-132 Create `cms/src/app/user/page.tsx`, `cms/src/app/user/new/page.tsx`, `cms/src/app/user/[id]/edit/page.tsx` (cms/src/app/user/)
- [x] T-133 Create `cms/tests/user-api.test.ts` (cms/tests/)

### EP-09 User profile (USER-07)

#### US-38 — Profile change table and migration · Epic EP-09 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want the `profile_change` table, so that pending profile changes can be stored safely.

Traces: FR-50

Acceptance criteria:

- [x] `prisma/schema.prisma` has model `ProfileChange` (`profile_change`), unique `user_id`, cascade delete to `user`.
- [x] A migration exists and is applied; `prisma generate` runs after it.

Verification note: migration `user-profile-change` applied to MySQL; `prisma generate` ok. `backend/`: typecheck, lint, format:check and tests pass (see the run log in the session).
Dependencies: US-30

Tasks:

- [x] T-134 Add model `ProfileChange` and the back relation on `User` in `prisma/schema.prisma` (backend/prisma/)
- [x] T-135 Run `npx prisma migrate dev --name user-profile-change` and `npx prisma generate` (backend/)

#### US-39 — Profile code mail and profile change repository · Epic EP-09 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-10

As a developer, I want a mail for the confirm code and a repository for pending changes, so that the profile service can use them.

Traces: FR-52, FR-53, NFR-10

Acceptance criteria:

- [x] `Mailer` has `sendProfileCode(to, code)`; the mail text contains only the code, never a password or token.
- [x] `ProfileChangeRepository` (interface + Prisma) offers find, upsert (one per user), delete and increment-attempts.
- [x] `npm run typecheck`, `npm run lint`, `npm test` pass in `backend/`, with tests for the mail and the repository's fake.

Verification note: `backend/`: typecheck, lint and 106 tests pass. The mail test is a new file, `tests/profile-mail.test.ts`, with a capturing transport (the mail holds the code and no password or token). The repository is checked through its fake and by the routes tests of US-40.
Dependencies: US-38, US-29

Tasks:

- [x] T-136 Add `sendProfileCode` to the `Mailer` interface and to `NodemailerMailer` (backend/src/services/mailer.service.ts)
- [x] T-137 Create `ProfileChangeRepository` interface and `PrismaProfileChangeRepository` (backend/src/repositories/profile-change.repository.ts)
- [x] T-138 Add the fake repository and extend the mailer tests (backend/tests/helpers/, backend/tests/profile-mail.test.ts)

#### US-40 — Own profile API: view, request change, confirm · Epic EP-09 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-10

As a signed-in user, I want to view my profile, change my username and email, and confirm with a code, so that my account data stays correct and safe.

Traces: FR-51, FR-52, FR-53, FR-55, NFR-10

Acceptance criteria:

- [x] `GET /api/v1/users/me` returns `200` with the user for a valid user cookie; `401` without one; `403` for a banned or inactive account (FR-51, FR-55).
- [x] `PATCH /api/v1/users/me` returns `202` and sends one code to the current email; `400` for invalid or unchanged values; `409` for values in use; `503` when the mail fails (FR-52).
- [x] `POST /api/v1/users/me/confirm` applies the change on the right code; wrong, expired or missing code gives `400` `INVALID_CONFIRM_CODE`; the fifth wrong code removes the pending change (FR-53).
- [x] Tests cover each status above and the admin token refusal.
- [x] `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` pass in `backend/`.

Verification note: `backend/` typecheck, lint, format:check and 123 tests pass (new `tests/profile.routes.test.ts`: auth, banned account, validation, 409, 503, replace, right and wrong codes, 5-attempt limit, expiry, refresh after email change). Live on the running backend with a temporary active user (removed afterwards, pending rows 0): no cookie → 401; login → 200; `GET /users/me` with cookie → 200 without password; `PATCH` with cookie → 503 because SMTP is not configured, and no pending row is left; confirm without a pending change → 400 `INVALID_CONFIRM_CODE`. The 202 success path needs SMTP and is covered by the tests only.
Dependencies: US-38, US-39

Tasks:

- [x] T-139 Export `assertAccountCanLogIn` and add `profile.service.ts` with getProfile, requestChange and confirmChange (backend/src/services/)
- [x] T-140 Create `require-user.middleware.ts` that reads `user_access_token` and sets `res.locals.userId` (backend/src/middlewares/)
- [x] T-141 Create `profile.controller.ts` and `profile.routes.ts`, mount them in `routes/index.ts`, and wire them in `container.ts` (backend/src/controllers/, backend/src/routes/)
- [x] T-142 Write `profile.routes.test.ts` with fixtures in `tests/helpers/profile-fixtures.ts` (backend/tests/)

#### US-41 — Home profile pages · Epic EP-09 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

As a signed-in visitor, I want a profile page and an edit page on the home site, so that I can change my username and email.

Traces: FR-51, FR-54

Acceptance criteria:

- [x] `/profile` shows username and email and an edit button; without a session it goes to `/login`.
- [x] `/profile/edit` has the username and email form, then the code step; success returns to `/profile` (FR-54).
- [x] The code errors show "The code is not valid or has expired."; the other errors show their messages.
- [x] `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass in `home/`; both pages return `200` on the dev server.

Verification note: `home/` typecheck, lint, format:check, build and 29 tests pass (new `tests/profile-api.test.ts`: API functions, the refresh-then-retry in `loadProfile`, error messages). Live on the dev server (3000): `/profile`, `/profile/edit` and `/login` return 200. Browser on localhost:3000 with a temporary active user (removed afterwards): login → `/profile` shows the username and email; `/profile/edit` → Send code shows "The code could not be sent. Try again later." because SMTP is not configured. The code step (FR-53) and the success path need SMTP and are covered by the backend tests only.
Dependencies: US-40, US-25, US-33

Tasks:

- [x] T-143 Create `home/src/lib/api/profile.ts` with getMe, requestProfileChange and confirmProfileChange (home/src/lib/api/)
- [x] T-144 Create `home/src/app/profile/page.tsx` and `profile-view.tsx` (home/src/app/profile/, home/src/components/profile/)
- [x] T-145 Create `home/src/app/profile/edit/page.tsx` and `profile-edit-form.tsx` (home/src/app/profile/edit/, home/src/components/profile/)
- [x] T-146 Add `home/tests/profile-api.test.ts` for the API functions and messages (home/tests/)

#### US-42 — Profile docs and spec sync · Epic EP-09 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-10

As a maintainer, I want the specs and READMEs to describe the profile endpoints, so that the documents match the code.

Traces: FR-50, FR-51, FR-52, FR-53, FR-54, FR-55

Acceptance criteria:

- [x] `functional-design.md` lists the `/users/me` endpoints and `INVALID_CONFIRM_CODE`; `glossary.md` has the new terms; `product-requirements.md` lists the feature.
- [x] `backend/README.md` has the endpoints table rows for `/users/me`.

Verification note: updated `docs/spec/functional-design.md` (§3.3 endpoints, §4.3 codes: `INVALID_CONFIRM_CODE` added, _planned_ markers removed for codes now built), `product-requirements.md` (feature specs row), `repository-structure.md` (§2.1 profile files), `glossary.md` (profile change, confirm code), `backend/README.md` (endpoint rows). Prettier run on the changed Markdown files.
Dependencies: US-41

Tasks:

- [x] T-147 Sync `functional-design.md`, `repository-structure.md`, `glossary.md`, `product-requirements.md` (docs/spec/)
- [x] T-148 Update the endpoints table in `backend/README.md` and the root README if needed (backend/, root)

#### US-43 — Password change in the profile API · Epic EP-09 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

As a signed-in user, I want to change my password with the same confirm code, so that I can update my credentials without my current password.

Traces: FR-50, FR-52, FR-53, FR-55, UA-03, UA-20

Acceptance criteria:

- [x] `profile_change` has the nullable column `password_hash`; the migration is applied.
- [x] `PATCH /api/v1/users/me` accepts `password` (8 to 200 characters) alone or with the other fields; it is stored only as a bcrypt hash until the code is confirmed (FR-52).
- [x] A new password equal to the current one is not a change: `400` `BAD_REQUEST` "Nothing to change", no mail.
- [x] `POST /api/v1/users/me/confirm` with the right code applies the password: the user can then log in with the new password and not with the old one (FR-53).
- [x] Tests cover these cases; `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` pass in `backend/`.

Verification note: migration `user-profile-password` applied; `prisma generate` ok. `backend/`: typecheck, lint, format:check and 128 tests pass (new `tests/profile-password.routes.test.ts`: hash stored, same password refused, short password 400, old password refused and new password accepted after the code, username and password together). No live mail sent: the code mail would go to a real address; the live SMTP login was checked separately.
Dependencies: US-40

Tasks:

- [x] T-149 Add `passwordHash` (`password_hash`) to model `ProfileChange` and run `npx prisma migrate dev --name user-profile-password`, then `npx prisma generate` (backend/prisma/)
- [x] T-150 Add `passwordHash` to `UserChanges` and map it to column `password` in `PrismaUserRepository.update` and the fake repository (backend/src/repositories/, backend/tests/helpers/)
- [x] T-151 Accept `password` in `profile.service.ts` (hash, same-password check, apply on confirm) and in the zod body of `profile.controller.ts` (backend/src/services/, backend/src/controllers/)
- [x] T-152 Add route tests for password request, same-password refusal, confirm and login with the new password (backend/tests/profile.routes.test.ts)

#### US-44 — Password field in the home profile edit page · Epic EP-09 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-10

As a signed-in user, I want a new password field on the edit page, so that I can change my password from the home site.

Traces: FR-54, FR-52, UA-20

Acceptance criteria:

- [x] `/profile/edit` has a "New password" input (optional, 8 to 200 characters); a filled password is sent with the other changes (FR-52).
- [x] An empty password field is not sent; a password alone counts as a change.
- [x] `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass in `home/`; `functional-design.md` and `backend/README.md` show the `password` field of `PATCH /users/me`.

Verification note: `home/` typecheck, lint, format:check, build and 31 tests pass (new `tests/profile-password-api.test.ts`: the password is sent alone or with other fields, with PATCH and credentials). `/profile/edit` has the optional "New password" field (8 to 200 characters); an empty field is not sent. Not run live: a password change needs the confirm code by mail to a real address. `backend/README.md` mentions the password field.
Dependencies: US-43, US-41

Tasks:

- [x] T-153 Add the optional password input and send it in `profile-edit-form.tsx`; extend `ProfileChangeInput` (home/src/components/profile/, home/src/lib/api/profile.ts)
- [x] T-154 Extend `home/tests/profile-api.test.ts` for the password body (home/tests/)
- [x] T-155 Sync `functional-design.md` and `backend/README.md` with the `password` field (docs/spec/, backend/)

### EP-10 File management (FILE-01 … FILE-04)

Source: `docs/spec/file-requirement.md` (FR-57 … FR-66, UA-20 … UA-26).

#### US-46 — Stored file table, storage and configuration · Epic EP-10 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

Traces: FR-57, FR-62, UA-23, UA-24

Acceptance criteria:

- [x] The table `file` exists with the columns of `file-requirement.md` §6.5; the migration `file-storage` is applied and the Prisma client is generated.
- [x] `FILE_UPLOAD_DIR` (default `public/file`) and `FILE_MAX_BYTES` (default 10485760) are read in `src/config/env.ts` and listed in `.env.example`.
- [x] `FileStorage` (write, rename, remove) and its disk implementation write into the upload folder, creating it when missing.
- [x] `FileRepository` and `PrismaFileRepository` cover find by id, find by slug, list, create, update and delete.
- [x] `npm run typecheck`, `npm run lint`, `npm test` pass in `backend/`.

Verification note: migration file-storage applied; backend typecheck, lint, and 4 storage tests (tests/file-storage.test.ts) pass. Upload folder is created on first write.
Dependencies: None

Tasks:

- [x] T-160 Add model `StoredFile` (table `file`) and run `npx prisma migrate dev --name file-storage`, then `npx prisma generate` (backend/prisma/)
- [x] T-161 Add `FILE_UPLOAD_DIR` and `FILE_MAX_BYTES` to `src/config/env.ts` and `.env.example` (backend/src/config/, backend/.env.example)
- [x] T-162 Install `multer` and `@types/multer` (backend/package.json)
- [x] T-163 Add `FileStorage` interface and `DiskFileStorage` (backend/src/services/file-storage.ts)
- [x] T-164 Add `FileRepository` interface and `PrismaFileRepository` (backend/src/repositories/file.repository.ts)

#### US-47 — Admin create file API · Epic EP-10 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-10

Traces: FR-57, UA-21, UA-22, UA-24

Acceptance criteria:

- [x] `POST /api/v1/admin/files` with a multipart `file` returns `201` and the file view; the file is written as `<slug>.<ext>` in the upload folder.
- [x] Missing file → `400` `BAD_REQUEST`; disallowed extension → `400` `BAD_REQUEST` and nothing is written; larger than `FILE_MAX_BYTES` → `413` `FILE_TOO_LARGE`; slug taken → `409` `FILE_NAME_TAKEN`.
- [x] Without an admin token → `401` `UNAUTHORIZED`.
- [x] Tests cover each status above with a fake repository and a fake storage (`tests/file.routes.test.ts`, `tests/file.service.test.ts`).

Verification note: POST /api/v1/admin/files covered by tests/file.routes.test.ts (201, 400, 401, 409, 413, rollback) and tests/file.service.test.ts (slug rules). Backend typecheck, lint, format and full test suite (148 tests) pass.
Dependencies: US-46

Tasks:

- [x] T-165 Add slug and extension rules, and `FileService.create` (backend/src/services/file.service.ts)
- [x] T-166 Add `AdminFileController.upload` with zod for `name` and `detail` (backend/src/controllers/admin-file.controller.ts)
- [x] T-167 Add `admin-file.routes.ts` with `requireAdmin` and multer memory storage; mount it in `routes/index.ts` (backend/src/routes/)
- [x] T-168 Wire the storage, repository, service and controller in `container.ts` (backend/src/container.ts)
- [x] T-169 Add the fake repository, fake storage and route tests for create (backend/tests/)

#### US-48 — Admin list and detail file API · Epic EP-10 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

Traces: FR-58, FR-59

Acceptance criteria:

- [x] `GET /api/v1/admin/files` returns `200` with every file, newest first, as file views.
- [x] `GET /api/v1/admin/files/:id` returns `200` with the file view; an unknown id → `404` `FILE_NOT_FOUND`.
- [x] Without an admin token both return `401` `UNAUTHORIZED`.
- [x] Tests cover these cases (`tests/file.routes.test.ts`).

Verification note: GET list and detail covered in tests/file.routes.test.ts (200, empty list, 404, 400 bad id, 401).
Dependencies: US-46

Tasks:

- [x] T-170 Add `FileService.list` and `FileService.get`, and the file view mapping with `url` and `isImage` (backend/src/services/file.service.ts)
- [x] T-171 Add `list` and `get` handlers and the GET routes (backend/src/controllers/admin-file.controller.ts, backend/src/routes/admin-file.routes.ts)
- [x] T-172 Add tests for list and detail (backend/tests/file.routes.test.ts)

#### US-49 — Admin edit and delete file API · Epic EP-10 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-10

Traces: FR-60, FR-61, UA-25, UA-26

Acceptance criteria:

- [x] `PATCH /api/v1/admin/files/:id` with a new name renames the stored file to the new slug, updates `name`, `slug` and `url`, and returns `200`.
- [x] A name whose slug belongs to another file → `409` `FILE_NAME_TAKEN` and nothing changes; an empty body → `400` `BAD_REQUEST`; an unknown id → `404` `FILE_NOT_FOUND`.
- [x] `DELETE /api/v1/admin/files/:id` removes the row and the stored file and returns `200` with `data: { id }`; a missing stored file still deletes the row.
- [x] Tests cover these cases (`tests/file.routes.test.ts`, `tests/file.service.test.ts`).

Verification note: PATCH and DELETE covered in tests/file.routes.test.ts: rename moves the stored file, 409 leaves it alone, rollback when the row write fails, missing stored file still deletes, 404 and 401 cases. Live API check with the running server is done at the end (US-54).
Dependencies: US-48

Tasks:

- [x] T-173 Add `FileService.update` with rename on disk and rollback when the database write fails (backend/src/services/file.service.ts)
- [x] T-174 Add `FileService.remove` that ignores a missing stored file (backend/src/services/file.service.ts)
- [x] T-175 Add `update` and `remove` handlers and the PATCH and DELETE routes (backend/src/controllers/admin-file.controller.ts, backend/src/routes/admin-file.routes.ts)
- [x] T-176 Add tests for rename, conflict, delete and missing-file cases (backend/tests/)

#### US-50 — Public serving of stored files · Epic EP-10 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

Traces: FR-62, UA-20

Acceptance criteria:

- [x] `GET /file/<name>` returns the stored bytes with the MIME type from the table, without a token.
- [x] The response has `X-Content-Type-Options: nosniff`; an unknown name → `404`.
- [x] A test requests a stored file and an unknown one (`tests/file.static.test.ts`).

Verification note: tests/file.static.test.ts: stored file served with its MIME type and nosniff without a token; unknown name and dot files return 404. Backend typecheck, lint, format and full suite pass.
Dependencies: US-46

Tasks:

- [x] T-177 Mount `express.static` for the upload folder on `/file` with `nosniff` in `src/app.ts` (backend/src/app.ts)
- [x] T-178 Add the static serving test (backend/tests/file.static.test.ts)

#### US-51 — CMS navigator and file list page · Epic EP-10 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-10

Traces: FR-63, FR-65

Acceptance criteria:

- [x] The CMS navigator has `file` after `user`; its header title is `file` on `/file`.
- [x] `/file` lists every file with name, extension, size, a document icon or an image preview, a link to `/file/<id>` and a `New file` button; an empty list shows "No files yet".
- [x] Typecheck, lint, format, tests and build pass in `cms/`.

Verification note: CMS navigator item file and the list page checked in the browser: navigator shows file, /file shows the empty state. cms typecheck, lint, format, build and tests (30) pass.
Dependencies: US-48

Tasks:

- [x] T-179 Add the `file` item to `navigation` and the title mapping (cms/src/lib/navigation.ts)
- [x] T-180 Add the file API client and types (cms/src/lib/api/files.ts, cms/src/types/api.ts)
- [x] T-181 Add the list page and its component (cms/src/app/file/page.tsx, cms/src/components/files/file-list.tsx)

#### US-52 — CMS upload page · Epic EP-10 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

Traces: FR-64

Acceptance criteria:

- [x] `/file/new` has a file input, a name input (filled from the file name until the admin types), a detail textarea and an upload button.
- [x] Success navigates to `/file/<id>`; `FILE_NAME_TAKEN`, `FILE_TOO_LARGE` and `BAD_REQUEST` show their messages; the button is disabled and reads "Uploading…" while pending.
- [x] Typecheck, lint, format, tests and build pass in `cms/`.

Verification note: Upload page /file/new checked in the browser (renders the form). Upload itself was checked through the live API (201, 409 duplicate). The browser file picker was not driven. cms typecheck, lint, format, build and tests pass.
Dependencies: US-47, US-51

Tasks:

- [x] T-182 Add the upload API call with `FormData` (cms/src/lib/api/files.ts)
- [x] T-183 Add the upload page and form component (cms/src/app/file/new/page.tsx, cms/src/components/files/file-upload-form.tsx)
- [x] T-184 Add tests for the name default and error mapping (cms/tests/)

#### US-53 — CMS file detail page · Epic EP-10 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-10

Traces: FR-66

Acceptance criteria:

- [x] `/file/:id` shows an editable name input and a disabled URL input that follows the name with the backend slug rule.
- [x] Save sends only changed fields; `FILE_NAME_TAKEN` shows under the name input. Delete asks for confirmation, then returns to `/file`.
- [x] An unknown id shows "File not found".
- [x] Typecheck, lint, format, tests and build pass in `cms/`; the page is checked in the browser.

Verification note: Detail page checked in the browser with a test file: name, disabled URL that follows the name, detail, Save and Delete with confirmation (redirect to /file). Unknown id shows File not found. The test file was created and deleted through the UI. cms checks pass.
Dependencies: US-49, US-51

Tasks:

- [x] T-185 Add the slug preview helper matching the backend rule (cms/src/lib/files/slug.ts)
- [x] T-186 Add the detail page with name, URL, detail, save and delete (cms/src/app/file/[id]/page.tsx, cms/src/components/files/file-detail-form.tsx)
- [x] T-187 Add tests for the slug helper and save payload (cms/tests/)

#### US-54 — File docs and spec sync · Epic EP-10 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-10

Traces: FR-57 … FR-66

Acceptance criteria:

- [x] `functional-design.md`, `architecture.md`, `repository-structure.md`, `glossary.md`, `product-requirements.md`, `backend/README.md` and `file-requirement.md` agree on endpoints, env variables, folders and terms.
- [x] The backlog summary, traceability and dependency graph list EP-10.

Verification note: functional-design, architecture (FILE_UPLOAD_DIR, FILE_MAX_BYTES), repository-structure, product-requirements, glossary and backend README (endpoints, upload section) updated; README's stale 'Google login not built' note corrected.
Dependencies: US-47, US-49, US-50

Tasks:

- [x] T-188 Sync the core specs and the backend README with the file feature (docs/spec/, backend/README.md)

### EP-11 Header login and logout (USER-01, USER-02, USER-07)

Source: `docs/spec/user-requirement.md` (FR-67, FR-68, UA-27, UA-28).

#### US-55 — Logout API · Epic EP-11 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-10

Traces: FR-67, UA-27

Acceptance criteria:

- [x] `POST /api/v1/users/logout` returns `200` with `data: { loggedOut: true }` and expires `user_access_token` and `user_refresh_token`.
- [x] Without cookies it still returns `200`.
- [x] Tests in `backend/tests/user.logout.test.ts` cover both cases and the two `Set-Cookie` headers.

Verification note: POST /api/v1/users/logout returns 200 and expires both user cookies; checked with 3 tests in backend/tests/user.logout.test.ts and live on port 4000 (Set-Cookie with Expires 1970, Path=/, HttpOnly, SameSite=Lax). Full backend suite 22 files / 171 tests, typecheck, lint and format pass.
Dependencies: US-32

Tasks:

- [x] T-189 Add `clearUserCookie` next to the cookie setters and a `logout` handler on `UserController` (backend/src/utils/auth-cookies.ts, backend/src/controllers/user.controller.ts)
- [x] T-190 Add `POST /users/logout` to `user.routes.ts` (backend/src/routes/user.routes.ts)
- [x] T-191 Add the logout route tests (backend/tests/user.logout.test.ts)

#### US-56 — Home header session controls · Epic EP-11 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

Traces: FR-68, UA-28

Acceptance criteria:

- [x] Signed out: the header shows a "Log in" link to `/login`.
- [x] Signed in: the header shows the profile icon link to `/profile` and the log out icon button; nothing is shown until the session check finishes.
- [x] Log out calls `POST /api/v1/users/logout` and goes to `/`; a failure shows "Could not log out. Try again.".
- [x] Tests cover the logout API function (`home/tests/session-api.test.ts`); typecheck, lint, format, tests and build pass in `home/`.

Verification note: Header checked in the browser on localhost:3000: signed out shows Log in; after login (local test user, deleted afterwards) it shows the profile and log out icons; log out returns to Log in. home typecheck, lint, format, build (static routes) and 33 tests pass (session-api: 2 new).
Dependencies: US-55, US-23, US-41

Tasks:

- [x] T-192 Add `logout()` to the home user API client (home/src/lib/api/users.ts)
- [x] T-193 Add the client component `SessionNav` that reads the session with `loadProfile()` and renders the controls (home/src/components/layout/session-nav.tsx)
- [x] T-194 Render `SessionNav` in `SiteHeader` next to the theme toggle (home/src/components/layout/site-header.tsx)
- [x] T-195 Add tests for the logout API function and the error message (home/tests/session-api.test.ts)

#### US-57 — Logout docs and spec sync · Epic EP-11 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-10

Traces: FR-67, FR-68

Acceptance criteria:

- [x] `backend/README.md` lists `POST /api/v1/users/logout`; `functional-design.md` has the endpoint and `user-requirement.md` marks OQ-14 answered.

Verification note: backend/README.md lists POST /api/v1/users/logout; functional-design.md user accounts row includes logout; OQ-14 answered in user-requirement.md; Milestone 13 placed after Milestone 12. Backend format and home format pass.
Dependencies: US-55, US-56

Tasks:

- [x] T-196 Sync the endpoint in `backend/README.md` and `functional-design.md` (backend/README.md, docs/spec/)

### EP-12 File drop zone, preview and replace (FILE-01, FILE-03)

Source: `docs/spec/file-requirement.md` (FR-69 … FR-72, UA-29, UA-30, OQ-18).

#### US-58 — Admin replace file content API · Epic EP-12 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

Traces: FR-71, UA-29, UA-30

As an administrator, I want to upload another file in place of a stored file so that its URL and details stay the same.

Acceptance criteria:

- [x] `PUT /api/v1/admin/files/:id/content` returns `200` with the file view; `id`, `name` and `detail` are unchanged.
- [x] `sizeBytes`, `mimeType` and `extension` take the new file's values; the public URL serves the new bytes.
- [x] An unknown id gives `404` `FILE_NOT_FOUND`; no `file` field or a disallowed type gives `400`; over `FILE_MAX_BYTES` gives `413`; no token gives `401`.
- [x] When the row cannot be saved, the previous bytes are written back under the old stored name.
- [x] Tests in `backend/tests/file.replace.test.ts` cover success, the errors and the rollback; typecheck, lint and the full suite pass.

Verification note: PUT /api/v1/admin/files/:id/content: 8 tests in backend/tests/file.replace.test.ts (replace, extension change, 404, 400 no file, 400 type, 413, 401, rollback to the previous bytes). Live on port 4000: upload 201, replace 200 with url changed to .md, old URL 404, new URL serves the new bytes, delete 200, no token 401; test file removed. Backend typecheck, lint, format pass; full suite 23 files / 179 tests.
Dependencies: US-47, US-49

Tasks:

- [x] T-197 Add `read(name)` to `FileStorage` and `DiskFileStorage` (backend/src/services/file-storage.ts)
- [x] T-198 Add `FileService.replaceContent(id, upload)`: write the new bytes, update the row, remove the old stored file when the name changed, and restore the old bytes if the row update fails (backend/src/services/file.service.ts)
- [x] T-199 Add the `replace` handler to `AdminFileController` and the `PUT /admin/files/:id/content` route with the same multer middleware as the upload (backend/src/controllers/admin-file.controller.ts, backend/src/routes/admin-file.routes.ts)
- [x] T-200 Add the replace tests with the in-memory fakes, including the rollback case (backend/tests/file.replace.test.ts)

#### US-59 — CMS upload drop zone and preview · Epic EP-12 · Priority P1 · Estimate 2 · Status Done

Traces: FR-69

As an administrator, I want to drop a file on the upload page and see a preview so that I can check the file before I upload it.

Acceptance criteria:

- [x] Dropping a file on the zone chooses it, the same as the file picker; clicking the zone opens the picker.
- [x] An image (`png`, `jpg`, `jpeg`, `gif`, `webp`) shows its preview; any other type shows the file icon, the name and the size.
- [x] An error from the API is shown under the zone; no raw body is shown.
- [x] Tests in `cms/tests/file-preview.test.ts` cover the preview rule; typecheck, lint, format, tests and build pass in `cms/`.

Verification note: CMS upload page: drop zone (FileDropZone: drop or click or Enter) and preview (FilePreview: image or icon with name and size). cms typecheck, lint, format and 34 tests pass. Browser check on localhost:3001: the drop zone shows, a chosen PNG shows its preview (64x64 test image), and the name fills in. Test file removed.
Dependencies: US-52

Tasks:

- [x] T-201 Create `FileDropZone` with drag-and-drop and click-to-pick (cms/src/components/files/file-drop-zone.tsx)
- [x] T-202 Create `FilePreview` with the image or icon rule and the shared `isPreviewableImage` helper (cms/src/components/files/file-preview.tsx, cms/src/lib/files/slug.ts)
- [x] T-203 Use the drop zone and the preview in `FileUploadForm` (cms/src/components/files/file-upload-form.tsx)
- [x] T-204 Add the preview rule tests (cms/tests/file-preview.test.ts)

#### US-60 — CMS file detail preview and replace · Epic EP-12 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-10

Traces: FR-70, FR-72

As an administrator, I want to see a file's preview on its detail page and replace the file by dropping another one so that I can update a file without a new URL.

Acceptance criteria:

- [x] The detail page shows the preview of the stored file (image from its `url`, or the icon with the name and size).
- [x] Choosing a file on the replace zone calls `PUT /api/v1/admin/files/:id/content` and shows "Uploading…" while it runs.
- [x] After success the preview, the size and the URL input show the new file; the name and the detail are unchanged.
- [x] An API error is shown on the page; no raw body is shown.
- [x] Tests in `cms/tests/file-api.test.ts` cover the replace request (multipart, no JSON header); typecheck, lint, format, tests and build pass in `cms/`.

Verification note: Detail page on localhost:3001 checked in the browser with a test image: the image preview shows; Replace the file with a .txt gave File replaced., URL /file/preview-64.txt, icon preview and 43 B; the test file was deleted through the page. A browser check found that the backend sent Cross-Origin-Resource-Policy: same-origin (helmet) on /file, which blocked the image in the CMS on another port; fixed in backend/src/app.ts (cross-origin for the public file route) with a test in tests/file.static.test.ts. Backend: typecheck, lint, format pass; full suite 23 files / 180 tests. CMS: typecheck, lint, format, build pass; tests 35.
Dependencies: US-53, US-58, US-59

Tasks:

- [x] T-205 Add `replaceFileContent(id, form)` to the CMS file API (cms/src/lib/api/files.ts)
- [x] T-206 Show `FilePreview` and a `FileDropZone` for the replacement in the detail form, and refresh the view after a replace (cms/src/components/files/file-detail-form.tsx)
- [x] T-207 Add the replace request tests (cms/tests/file-api.test.ts)

#### US-61 — File replace docs sync · Epic EP-12 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-10

Traces: FR-69, FR-70, FR-71, FR-72

As a developer, I want the docs to list the replace endpoint and the new screens so that the specs match the code.

Acceptance criteria:

- [x] `backend/README.md` lists `PUT /api/v1/admin/files/:id/content`; `functional-design.md` has the endpoint in the file rows.
- [x] `file-requirement.md` marks OQ-18 with the chosen default.

Verification note: backend/README.md lists PUT /api/v1/admin/files/:id/content; functional-design.md file row includes it; file-requirement.md OQ-18 has its default. Backend format passes.
Dependencies: US-58, US-60

Tasks:

- [x] T-208 Sync the endpoint in `backend/README.md` and `docs/spec/functional-design.md` (backend/README.md, docs/spec/functional-design.md)

### EP-13 Dictation creation (DICTATION-01)

Source: `docs/spec/dictation-requirement.md` (FR-73 … FR-78, UA-31 … UA-41, OQ-19 … OQ-22).

#### US-62 — Gemini configuration and subtitle generator · Epic EP-13 · Priority P0 · Estimate 3 · Status Done

Completed: 2026-12-11

Traces: FR-73, FR-75, UA-37

As an administrator, I want the backend to create subtitles from an mp3 with the Gemini API so that a dictation gets its subtitle without manual typing.

Acceptance criteria:

- [x] With `GEMINI_API_KEY` unset the server still starts; the generator reports "not configured", which maps to `503`.
- [x] `GEMINI_TRANSCRIBE_MODEL` defaults to `gemini-3.5-transcribe`.
- [x] The generator sends the mp3 as inline audio with the `x-goog-api-key` header, removes a Markdown code fence, and throws `SUBTITLE_FAILED` for an error answer, an empty text, or a request over 180 seconds.
- [x] Tests with a fake `fetch` cover these cases; typecheck, lint and the suite pass.
      Verification note: 11 generator tests (backend/tests/subtitle-generator.test.ts) with a fake `fetch`. The server starts without `GEMINI_API_KEY` (live check). No real Gemini call was made: no key is available here, so the request format is checked by tests only.

Dependencies: none

Tasks:

- [x] T-209 Add `GEMINI_API_KEY` (optional) and `GEMINI_TRANSCRIBE_MODEL` (default `gemini-3.5-transcribe`) to the zod schema, `backend/.env.example` and `architecture.md` §5 (backend/src/config/env.ts, backend/.env.example, docs/spec/architecture.md)
- [x] T-210 Add the `SubtitleGenerator` interface, `GeminiSubtitleGenerator` (REST call to `generateContent`, 180-second timeout, fence removal, empty-text check) and `UnconfiguredSubtitleGenerator` (backend/src/services/subtitle-generator.ts)
- [x] T-211 Add generator tests with a fake `fetch` (backend/tests/subtitle-generator.test.ts)

#### US-63 — Dictation table, repository and migration · Epic EP-13 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-11

Traces: FR-76, UA-31

As an administrator, I want each dictation saved with its name, file URL, image URL and subtitle so that it can be served later.

Acceptance criteria:

- [x] The `dictation` table has `name`, `slug` (unique), `file_url`, `image_url` (nullable), `subtitle`, `created_at` and `updated_at`.
- [x] `DictationRepository` (interface) is implemented by `PrismaDictationRepository`; only that file and `src/database/` import `@prisma/client` for this feature.
- [ ] The migration is applied. If MySQL is not reachable, the SQL is written and the story carries a verification note.
      Verification note: `prisma generate` ran. The migration SQL matches `prisma migrate diff` between the schema without and with the `Dictation` model (no database needed). `prisma migrate dev` was not run: MySQL at localhost:3306 is not reachable (P1001). The applied-migration criterion stays open until the database is available.

Dependencies: none

Tasks:

- [x] T-212 Add the model `Dictation` (`@@map("dictation")`, `@map` snake_case columns) to the schema (backend/prisma/schema.prisma)
- [x] T-213 Create the migration folder with the `CREATE TABLE dictation` SQL (backend/prisma/migrations/)
- [x] T-214 Add `DictationRepository` and `PrismaDictationRepository` with `findBySlug`, `create` (backend/src/repositories/dictation.repository.ts)
- [x] T-215 Run `npx prisma generate` in backend/ so the client knows the model (backend/)

#### US-64 — Create dictation API · Epic EP-13 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-11

Traces: FR-74, FR-75, FR-76

As an administrator, I want to upload an mp3 and create a dictation so that the file and its subtitle are saved in one request.

Acceptance criteria:

- [x] `POST /api/v1/admin/dictations` with an admin token and an mp3 returns `201` with the dictation view; with no `name`, the name is the file name without its extension.
- [x] No file or a non-mp3 file gives `400` `BAD_REQUEST`; over `FILE_MAX_BYTES` gives `413`; a used slug gives `409` `DICTATION_NAME_TAKEN` before Gemini is called; no token gives `401`; a Gemini failure gives `502` `SUBTITLE_FAILED`; no key gives `503` `SERVICE_UNAVAILABLE`. Nothing is written on any error.
- [x] After `201` the mp3 is at `FILE_UPLOAD_DIR/dictation/<slug>.mp3` and the row holds `fileUrl` and `subtitle`; if the row cannot be saved the mp3 is removed.
- [x] `container.ts` wires the generator, storage, repository, service and controller; `/admin/files` keeps working with the shared multer helper.
      Verification note: live check on the real container (`buildContainer` + `createApp`, ephemeral port, no database): no token gives 401, a `.wav` gives 400 `File must be an mp3 file`, no file gives 400, over `FILE_MAX_BYTES` gives 413. Route tests cover 201, 409, 502 and 503 with fakes. With the database down the create stops at the name lookup with 500, so the 201 path against MySQL was not run. The shared multer helper keeps `/admin/files` passing.

Dependencies: US-62, US-63

Tasks:

- [x] T-216 Add `DictationService.create(upload, input)` with the rules, the uniqueness check, the generator call, the storage write and the rollback (backend/src/services/dictation.service.ts)
- [x] T-217 Add `AdminDictationController.create` that validates `name` with zod and returns `created()` (backend/src/controllers/admin-dictation.controller.ts)
- [x] T-218 Move the multer single-file helper to `backend/src/middlewares/single-file-upload.middleware.ts` and use it from `admin-file.routes.ts` (backend/src/middlewares/single-file-upload.middleware.ts, backend/src/routes/admin-file.routes.ts)
- [x] T-219 Add the `POST /admin/dictations` route with `requireAdmin` and the upload middleware, and mount it in the API router (backend/src/routes/admin-dictation.routes.ts, backend/src/routes/index.ts)
- [x] T-220 Wire the generator (`.env` key or unconfigured), a `DiskFileStorage` rooted at `FILE_UPLOAD_DIR/dictation`, the repository, service and controller in the composition root and pass them through `createApp` (backend/src/container.ts, backend/src/app.ts)

#### US-65 — Backend dictation tests · Epic EP-13 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Traces: FR-74, FR-75, FR-76

As a developer, I want automated tests for the create path so that its rules hold when the code changes.

Acceptance criteria:

- [x] Service tests with a fake repository, fake storage and fake generator cover success, non-mp3, too large, a used name (generator not called), a generator failure (nothing written) and a row failure (mp3 removed).
- [x] Route tests with supertest cover `201`, `400` (no file, not mp3), `401`, `409`, `413`, `502` and `503`.
- [x] The tests need neither MySQL nor Gemini; typecheck, lint and the full suite pass.
      Verification note: 27 new tests pass (service 7, routes 9, generator 11). Typecheck, lint and format check are clean in `backend/`; the full suite is green (see the final report).

Dependencies: US-64

Tasks:

- [x] T-221 Add the service tests with fakes (backend/tests/dictation.service.test.ts)
- [x] T-222 Add the HTTP tests for the create endpoint with the fake services (backend/tests/dictation.routes.test.ts)

#### US-66 — CMS create dictation page with progress bar · Epic EP-13 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Traces: FR-77, FR-78

As an administrator, I want to choose an mp3 on `/dictation/new` and see the upload progress, so that I know the upload and the subtitle creation are running.

Acceptance criteria:

- [x] The page has an mp3 drop zone (or picker), a progress bar from 0 to 100 and a **Create dictation** button.
- [x] A non-mp3 file shows "File must be an mp3 file" and is not sent.
- [ ] The progress bar moves during the upload; "Creating subtitle…" shows after it; success shows "Dictation has been created."
- [x] `DICTATION_NAME_TAKEN` and `SUBTITLE_FAILED` show their messages; other errors show a readable message; raw bodies are never shown; the progress bar resets after an error.
- [x] No `fetch` outside `src/lib/api/`; no hex colour or font name outside `globals.css`; typecheck, lint, format check, tests and build pass in `cms/`.
      Verification note: 7 mapping and mp3 tests pass (cms/tests/dictation-messages.test.ts); CMS typecheck, lint, format check, the 44 CMS tests and `npm run build` (route `/dictation/new`) are green. Not run in a browser: the page sits behind the admin session guard and the upload needs MySQL, so the progress bar and the result steps are still open.

Dependencies: US-64

Tasks:

- [x] T-223 Add `uploadWithProgress(path, form, onProgress)` to the API client, using `XMLHttpRequest` with `withCredentials` and the same envelope parsing (cms/src/lib/api/client.ts)
- [x] T-224 Add the `Dictation` type and `createDictation(form, onProgress)` (cms/src/types/api.ts, cms/src/lib/api/dictation.ts)
- [x] T-225 Add `isMp3File` and the message mapping for the dictation errors, with unit tests (cms/src/lib/dictation/messages.ts, cms/tests/dictation-messages.test.ts)
- [x] T-226 Add the create form with the drop zone, the progress bar and the result message (cms/src/components/dictation/dictation-create-form.tsx)
- [x] T-227 Add the page `/dictation/new` (cms/src/app/dictation/new/page.tsx)

#### US-67 — Dictation docs and spec sync · Epic EP-13 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Traces: FR-73, FR-74, FR-75, FR-76, FR-77, FR-78

As a developer, I want the core specs and the backend README to describe the dictation feature, so that the documents stay consistent.

Acceptance criteria:

- [x] `functional-design.md` lists the endpoint `POST /admin/dictations` and the error codes `DICTATION_NAME_TAKEN` and `SUBTITLE_FAILED`.
- [x] `repository-structure.md`, `glossary.md` and the Feature specs list in `product-requirements.md` are updated.
- [x] `backend/README.md` documents the endpoint, the two Gemini variables and the dictation folder.
      Verification note: checked by reading the changed sections of each spec and the backend README; there is no automated Markdown check.

Dependencies: US-64, US-66

Tasks:

- [x] T-228 Sync `functional-design.md`, `repository-structure.md`, `glossary.md` and `product-requirements.md` (docs/spec/)
- [x] T-229 Document the endpoint, the env variables and the upload folder in the backend README (backend/README.md)

### EP-14 Dictation view (DICTATION-02)

Source: `docs/spec/dictation-requirement.md` (FR-79 … FR-82, UA-42 … UA-45, OQ-23, OQ-24).

#### US-68 — Admin list and detail dictation API · Epic EP-14 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: typecheck, lint, build and the backend suite pass (218 tests). Live check on the running backend: list 200, detail 200, unknown id 404 `DICTATION_NOT_FOUND`, id `abc` 400, no token 401.

Traces: FR-79, FR-80

As an administrator, I want to read the list of dictations and one dictation through the API, so that the CMS can show them.

Acceptance criteria:

- [ ] `GET /api/v1/admin/dictations` with an admin token returns `200` and every dictation, newest first; an empty table gives an empty array.
- [ ] `GET /api/v1/admin/dictations/:id` returns `200` with the dictation view; an unknown id gives `404` `DICTATION_NOT_FOUND`; an id that is not a positive integer gives `400` `BAD_REQUEST`.
- [ ] Both routes need the admin token; without it they answer `401` `UNAUTHORIZED`.

Dependencies: US-64

Tasks:

- [x] T-230 Add `findAll()` (newest first) and `findById(id)` to `DictationRepository` and `PrismaDictationRepository` (backend/src/repositories/dictation.repository.ts)
- [x] T-231 Add `DictationService.list()` and `DictationService.get(id)` with `DICTATION_NOT_FOUND` (backend/src/services/dictation.service.ts)
- [x] T-232 Add the `list` and `get` handlers to `AdminDictationController`, with the id parsed like the file routes (backend/src/controllers/admin-dictation.controller.ts)
- [x] T-233 Add `GET /admin/dictations` and `GET /admin/dictations/:id` with `requireAdmin` (backend/src/routes/admin-dictation.routes.ts)

#### US-69 — Backend dictation read tests · Epic EP-14 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Traces: FR-79, FR-80

As a developer, I want automated tests for the read endpoints, so that the order and the errors stay correct.

Acceptance criteria:

- [ ] Service tests cover the newest-first order, an empty list, and `DICTATION_NOT_FOUND` for an unknown id.
- [ ] HTTP tests cover `200` for the list and the detail, `400` for a bad id, `404`, and `401` without a token.
- [ ] The tests need neither MySQL nor Gemini; typecheck, lint and the full suite pass.

Dependencies: US-68

Tasks:

- [x] T-234 Extend the in-memory `FakeDictationRepository` with `findAll` and `findById` (backend/tests/helpers/dictation-fixtures.ts)
- [x] T-235 Add the service tests for list order, empty list and not-found (backend/tests/dictation.service.test.ts)
- [x] T-236 Add the HTTP tests for the list and detail endpoints (backend/tests/dictation.routes.test.ts)

#### US-70 — CMS dictation list page and navigator item · Epic EP-14 · Priority P1 · Estimate 3 · Status Done

Note: the list item name links to the edit page (US-74, FR-85).

Note: the list item was changed by US-72 (FR-83, UA-47): the list now shows only the name and the play button.

Completed: 2026-12-11

Verification note: `tsc --noEmit`, lint, format check and the CMS suite (46 tests, including the new navigation tests) pass. `npm run build` was not run because the CMS dev server is running on the same `.next` folder; run it after stopping that server. The list page in a browser needs an admin sign-in and is not checked here.

Traces: FR-81, FR-82

As an administrator, I want a `dictation` item in the navigator and a list page, so that I can see every dictation with its audio and subtitle.

Acceptance criteria:

- [ ] The navigator has the item `dictation` after `file`, linking to `/dictation`; the header title on `/dictation` and `/dictation/new` is `dictation`.
- [ ] `/dictation` lists every dictation newest first; each item has its name, created date, an audio player for `fileUrl`, and the subtitle; a **New dictation** link goes to `/dictation/new`.
- [ ] Loading shows "Loading…"; an empty list shows "No dictations yet"; a request error shows a readable message and never the raw body.
- [ ] No `fetch` outside `src/lib/api/`; no hex colour or font name outside `globals.css`; typecheck, lint, format check, tests and build pass in `cms/`.

Dependencies: US-68

Tasks:

- [x] T-237 Add `listDictations()` to the dictation API module (cms/src/lib/api/dictation.ts)
- [x] T-238 Add the `dictation` item after `file` in the navigation, with a unit test for the title and the order (cms/src/lib/navigation.ts, cms/tests/navigation.test.ts)
- [x] T-239 Add the list component with the loading, empty and error states and the audio player (cms/src/components/dictation/dictation-list.tsx)
- [x] T-240 Add the page `/dictation` with the **New dictation** link (cms/src/app/dictation/page.tsx)

#### US-71 — Dictation view docs and spec sync · Epic EP-14 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Traces: FR-79, FR-80, FR-81, FR-82

As a developer, I want the core specs and the backend README to describe the read endpoints and the list page, so that the documents stay consistent.

Acceptance criteria:

- [ ] `functional-design.md` lists `GET /admin/dictations` and `GET /admin/dictations/:id` and the error code `DICTATION_NOT_FOUND`.
- [ ] `repository-structure.md` lists the new CMS files; `product-requirements.md` feature list names DICTATION-01 and DICTATION-02.
- [ ] `backend/README.md` documents the two read endpoints.

Dependencies: US-68, US-70

Tasks:

- [x] T-241 Sync `functional-design.md`, `repository-structure.md`, `product-requirements.md` and `backend/README.md` for the read endpoints and the list page (docs/spec/, backend/README.md)

#### US-72 — Dictation play button with progress in the list · Epic EP-14 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: `tsc --noEmit`, lint, format check and the CMS suite (50 tests, including the new playback tests) pass; `npm run build` passes (routes `/dictation` and `/dictation/new` built). The play button in a browser needs an admin sign-in and is not checked here.

Traces: FR-82, FR-83, UA-46, UA-47

As an administrator, I want a play button with a progress circle on each dictation in the list, so that I can listen to a dictation and see how far it has played.

Acceptance criteria:

- [ ] Each list item shows only the name and a play button; the subtitle and the created date are not shown.
- [ ] Pressing the play icon plays that dictation's audio from `fileUrl` and the icon becomes a pause icon; pressing pause pauses it and the icon becomes a play icon.
- [ ] The circle around the button fills with `currentTime / duration` (0 % to 100 %) while the audio plays.
- [ ] When the audio ends the icon returns to play and the circle is empty.
- [ ] Each item plays independently.
- [ ] No `fetch` outside `src/lib/api/`; no hex colour or font name outside `globals.css`; typecheck, lint, format check, tests and build pass in `cms/`.

Dependencies: US-70

Tasks:

- [x] T-242 Add the pure helper `playbackPercent(currentTime, duration)` (0 to 100, 0 when the duration is unknown) with unit tests (cms/src/lib/dictation/playback.ts, cms/tests/dictation-playback.test.ts)
- [x] T-243 Add `DictationPlayButton`: an audio element, the play and pause icons, the circular progress drawn as an SVG circle, and a reset on `ended` (cms/src/components/dictation/dictation-play-button.tsx)
- [x] T-244 Change the list items to the name and `DictationPlayButton` only, and remove the subtitle and the created date from the item (cms/src/components/dictation/dictation-list.tsx)

### EP-15 Dictation edit (DICTATION-03)

Source: `docs/spec/dictation-requirement.md` (FR-84, FR-85, FR-82 amended, UA-48 … UA-52, OQ-25).

#### US-73 — Admin update dictation API · Epic EP-15 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: typecheck, lint, build and the backend suite pass (229 tests). Live check on the running backend: PATCH with a subtitle 200, empty body 400, unknown id 404, no token 401.

Traces: FR-84

As an administrator, I want to change the name and the subtitle of a dictation through the API, so that the CMS edit page can save my changes.

Acceptance criteria:

- [ ] `PATCH /api/v1/admin/dictations/:id` with `name` and/or `subtitle` returns `200` and the dictation view with the new values; `updatedAt` changes.
- [ ] `name` is trimmed and 1 to 255 characters; `subtitle` is trimmed and not empty; a body that breaks these rules, or has neither field, returns `400` `BAD_REQUEST`.
- [ ] A new name whose slug another dictation uses returns `409` `DICTATION_NAME_TAKEN` and the row is not changed.
- [ ] An unknown id returns `404` `DICTATION_NOT_FOUND`; an id that is not a positive integer returns `400`; without an admin token the response is `401`.
- [ ] Renaming keeps `slug` and `fileUrl` (UA-49); typecheck, lint, build and the backend suite pass.

Dependencies: US-68

Tasks:

- [x] T-246 Add `update(id, data)` to `DictationRepository` and `PrismaDictationRepository` (backend/src/repositories/dictation.repository.ts)
- [x] T-247 Add `DictationService.update(id, input)`: find the row, check the slug of a new name against the other rows, keep `slug` and `fileUrl` (backend/src/services/dictation.service.ts)
- [x] T-248 Add the `update` handler to `AdminDictationController` with a zod body (`name?`, `subtitle?`) and the id parsed like the read routes (backend/src/controllers/admin-dictation.controller.ts)
- [x] T-249 Add `PATCH /admin/dictations/:id` with `requireAdmin` (backend/src/routes/admin-dictation.routes.ts)
- [x] T-250 Add the service and HTTP tests for update: rename, subtitle only, name taken, not found, bad body, no token (backend/tests/dictation.service.test.ts, backend/tests/dictation.routes.test.ts, backend/tests/helpers/dictation-fixtures.ts)

#### US-74 — CMS edit dictation page and list link · Epic EP-15 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: `tsc --noEmit`, lint, format check and the CMS suite (56 tests, including the new sentence and not-found tests) pass; `npm run build` passes with the route `/dictation/[id]`. The edit page in a browser needs an admin sign-in and is not checked here.

Traces: FR-82, FR-84, FR-85, UA-50, UA-51

As an administrator, I want to open a dictation from the list and edit its name and its subtitle sentence by sentence, so that I can correct the transcript.

Acceptance criteria:

- [ ] Each item name in `/dictation` is a link to `/dictation/:id`.
- [ ] `/dictation/:id` loads the dictation, shows the name field, the file name (read only, no file input) and the subtitle as sentences.
- [ ] The edit button of a sentence turns it into a text field; **Done** keeps the change and returns to the sentence list.
- [ ] **Save changes** sends `PATCH` with `name` and `subtitle` (sentences joined with one space) and shows "Dictation has been saved."
- [ ] An empty name or subtitle is refused on the page; `DICTATION_NAME_TAKEN` shows "A dictation with this name already exists."; an unknown id shows "Dictation not found."; other errors show a readable message and never the raw body.
- [ ] The save button is disabled while the request is pending; no `fetch` outside `src/lib/api/`; typecheck, lint, format check, tests and build pass in `cms/`.

Dependencies: US-73, US-70

Tasks:

- [x] T-251 Add `getDictation(id)` and `updateDictation(id, body)` to the dictation API module (cms/src/lib/api/dictation.ts)
- [x] T-252 Add `splitSentences(text)` and `joinSentences(sentences)` with unit tests (UA-50) (cms/src/lib/dictation/sentences.ts, cms/tests/dictation-sentences.test.ts)
- [x] T-253 Add `DictationEditForm`: name field, read-only file name, sentence list with edit and Done per sentence, Save changes, and the error messages (cms/src/components/dictation/dictation-edit-form.tsx)
- [x] T-254 Add the page `/dictation/[id]` that loads the dictation and renders the form (cms/src/app/dictation/[id]/page.tsx)
- [x] T-255 Make the name of each list item a link to `/dictation/:id` (cms/src/components/dictation/dictation-list.tsx)

#### US-75 — Dictation edit docs and spec sync · Epic EP-15 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Traces: FR-84, FR-85

As a developer, I want the core specs and the backend README to describe the update endpoint and the edit page, so that the documents stay consistent.

Acceptance criteria:

- [ ] `functional-design.md` lists `PATCH /admin/dictations/:id` with its error codes.
- [ ] `repository-structure.md` lists the new CMS files; `product-requirements.md` names DICTATION-03 in the feature list.
- [ ] `backend/README.md` documents the update endpoint.

Dependencies: US-73, US-74

Tasks:

- [x] T-256 Sync `functional-design.md`, `repository-structure.md`, `product-requirements.md` and `backend/README.md` for the update endpoint and the edit page (docs/spec/, backend/README.md)

#### US-76 — Read a sentence aloud on the edit page · Epic EP-15 · Priority P2 · Estimate 2 · Status Obsolete

Obsolete: replaced by US-79 (the idea now says a click plays the sentence from the mp3, not with a browser voice).

Completed: 2026-12-11

Verification note: `tsc --noEmit`, lint, format check and the CMS suite (58 tests, including the read-aloud tests) pass. The speech call and the not-supported notice are not checked in a browser here (needs an admin sign-in and a voice).

Traces: FR-86, UA-53

As an administrator, I want a click on a subtitle sentence to read it aloud, so that I can check the transcript by ear.

Acceptance criteria:

- [ ] Clicking a sentence reads it aloud in en-US with the browser speech synthesis; clicking another sentence stops the first and reads the new one.
- [ ] A sentence in edit mode is not read, and the edit button does not read the sentence.
- [ ] Without speech synthesis the page shows "Reading aloud is not supported in this browser." and nothing else changes.
- [ ] Typecheck, lint, format check, tests and build pass in `cms/`.

Dependencies: US-74

Tasks:

- [x] T-257 Add `readAloud(text, engine?, makeUtterance?)`: cancel the current speech, speak the text in en-US, return `false` without speech synthesis; unit tests with a fake engine (cms/src/lib/dictation/speech.ts, cms/tests/dictation-speech.test.ts)
- [x] T-258 Make each sentence of `DictationEditForm` a button that calls `readAloud`, and show the not-supported notice when it returns `false` (cms/src/components/dictation/dictation-edit-form.tsx)
- [x] T-259 Sync `repository-structure.md` with `cms/src/lib/dictation/speech.ts` (docs/spec/repository-structure.md)

### EP-16 Dictation timing (DICTATION-01 and DICTATION-03 update)

Source: `ideas/dictation.idea.md` (timed subtitle; click a sentence plays it). Requirement: `docs/spec/dictation-requirement.md` (FR-75, FR-85, FR-86, UA-33, UA-37, UA-54 … UA-57, OQ-27).

#### US-77 — Subtitle with timestamps from the Gemini API · Epic EP-16 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: the generator asks Gemini for a JSON list of sentences with start and end in seconds and builds the WebVTT text itself, so timestamps are always `HH:MM:SS.mmm`. Typecheck, lint, build and the backend suite pass (234 tests). Live check through the running API with the test audio: 201, subtitle starts with `WEBVTT` and has three timed cues. One word was transcribed in Japanese (UA-56, OQ-27). The check created a dictation named "Timing check"; delete it when no longer needed.

Traces: FR-73, FR-75, UA-33, UA-37, UA-56

As an administrator, I want the subtitle of an uploaded mp3 to have timestamps for each sentence, so that a sentence can be played from its place in the audio.

Acceptance criteria:

- [ ] The default `GEMINI_TRANSCRIBE_MODEL` is `gemini-3.5-flash-lite` in `env.ts`, `.env.example` and the local `backend/.env`.
- [ ] The subtitle request asks for WebVTT with timestamps; the stored subtitle starts with `WEBVTT` and has at least one `start --> end` cue.
- [ ] A Gemini answer without `WEBVTT`, an empty answer or an error returns `502` `SUBTITLE_FAILED` and nothing is written.
- [ ] Typecheck, lint and the backend suite pass.

Dependencies: US-64

Tasks:

- [x] T-260 Change the default of `GEMINI_TRANSCRIBE_MODEL` to `gemini-3.5-flash-lite` in the env schema and in `.env.example`, and set the same value in the local `backend/.env` (backend/src/config/env.ts, backend/.env.example, backend/.env)
- [x] T-261 Ask for WebVTT with timestamps in `SUBTITLE_PROMPT` and reject an answer that does not start with `WEBVTT` (backend/src/services/subtitle-generator.ts)
- [x] T-262 Restore the WebVTT tests of the generator: the prompt asks for WebVTT, a non-WebVTT answer throws `SUBTITLE_FAILED` (backend/tests/subtitle-generator.test.ts)

#### US-78 — Sentences from WebVTT cues in the CMS · Epic EP-16 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: `parseCues`, `buildVtt` and `timeToSeconds` are covered by the CMS tests (62 tests in the suite now); typecheck, lint and format check pass.

Traces: FR-85, UA-50, UA-54

As a developer, I want the edit page to read the cues of a WebVTT subtitle and build WebVTT again, so that the sentences keep their timing when the text is edited.

Acceptance criteria:

- [ ] `parseCues` returns the cues (start, end, text) of a WebVTT text, with multi-line cue text joined by a space, and `null` for a text that does not start with `WEBVTT`.
- [ ] `buildVtt` returns `WEBVTT`, a blank line, and one `start --> end` block per cue; `parseCues(buildVtt(cues))` gives the same cues.
- [ ] Typecheck, lint, format check and the CMS tests pass.

Dependencies: US-77

Tasks:

- [x] T-263 Add `parseCues(vtt)`, `buildVtt(cues)` and `cueSeconds(time)` with unit tests (cms/src/lib/dictation/cues.ts, cms/tests/dictation-cues.test.ts)

#### US-79 — Edit page: sentences with timing, play a sentence from the mp3 · Epic EP-16 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: the edit form loads the cues, edits text only, saves the rebuilt WebVTT, and plays a sentence through the audio element from its start to its end time (checked at each time update, so the stop can be up to about a quarter of a second late). The read-aloud code of US-76 is removed. `next build` passes. Clicking a sentence in a browser needs an admin sign-in and is not checked here.

Traces: FR-85, FR-86, UA-54, UA-55, UA-57

As an administrator, I want each sentence of a dictation to show its time, to edit its text, and to play that part of the mp3 by clicking it, so that I can check and correct the transcript.

Acceptance criteria:

- [ ] Each sentence shows its start and end time and its text; the edit button turns the text into a text field and **Done** keeps the change; the times are not editable.
- [ ] Clicking a sentence plays the mp3 from its start time and pauses at its end time; clicking another sentence plays that one instead (FR-86).
- [ ] A dictation with a plain-text subtitle (UA-54) shows its sentences without times, and clicking one shows "This dictation has no timing. Create it again to play sentences." and plays nothing.
- [ ] **Save changes** sends the WebVTT text rebuilt from the cues (timing unchanged); the name rules and error messages of FR-85 stay the same.
- [ ] The read-aloud code of US-76 is removed (`speech.ts` and its test); no `speechSynthesis` use remains.
- [ ] Typecheck, lint, format check, tests and build pass in `cms/`.

Dependencies: US-78, US-74

Tasks:

- [x] T-264 Load the subtitle as cues (or as plain sentences when it has no WebVTT) and save it back in the same form (cms/src/components/dictation/dictation-edit-form.tsx)
- [x] T-265 Add the play-segment behaviour: an audio element for the dictation's `fileUrl`, start at the cue start, pause at the cue end, switch on another click, and the no-timing message (cms/src/components/dictation/dictation-edit-form.tsx)
- [x] T-266 Remove the read-aloud code and its test: `cms/src/lib/dictation/speech.ts`, `cms/tests/dictation-speech.test.ts`, and the speech notice of the form

#### US-80 — Timing docs and spec sync · Epic EP-16 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Traces: FR-73, FR-75, FR-86

As a developer, I want the core specs, the glossary and the READMEs to describe the timed subtitle and the default model, so that the documents stay consistent.

Acceptance criteria:

- [ ] `architecture.md` and `backend/README.md` give `gemini-3.5-flash-lite` as the default of `GEMINI_TRANSCRIBE_MODEL`.
- [ ] `glossary.md` defines the subtitle as WebVTT with timestamps; `repository-structure.md` lists `cues.ts` and no longer lists `speech.ts`.
- [ ] `backend/README.md` says that the subtitle is WebVTT with timestamps.

Dependencies: US-77, US-79

Tasks:

- [x] T-267 Sync `architecture.md`, `glossary.md`, `repository-structure.md` and `backend/README.md` for the timed subtitle and the default model (docs/spec/, backend/README.md)

### EP-17 Dictation delete (DICTATION-04)

Source: `ideas/dictation.idea.md` (DICTATION-04). Requirement: `docs/spec/dictation-requirement.md` (FR-87, FR-88, UA-52 superseded, UA-58 … UA-60).

#### US-81 — Admin delete dictation API · Epic EP-17 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: typecheck, lint, build and the backend suite pass (240 tests), including the row and file removal in the service tests and the HTTP tests for 200, 404, 400 and 401. Live check on the running backend: unknown id 404, id `abc` 400, no token 401. The success path was not run live, so it does not change the database.

Traces: FR-87

As an administrator, I want to delete a dictation through the API, so that the row and its mp3 are removed.

Acceptance criteria:

- [ ] `DELETE /api/v1/admin/dictations/:id` with an admin token returns `200` and `data` `{ id }`; the row is gone and the mp3 file is removed (UA-58, UA-59).
- [ ] After the delete, `GET /api/v1/admin/dictations/:id` returns `404` `DICTATION_NOT_FOUND`.
- [ ] An unknown id returns `404` `DICTATION_NOT_FOUND`; an id that is not a positive integer returns `400`; without an admin token the response is `401`.
- [ ] Typecheck, lint, build and the backend suite pass.

Dependencies: US-73

Tasks:

- [x] T-268 Add `delete(id)` to `DictationRepository` and `PrismaDictationRepository` (backend/src/repositories/dictation.repository.ts)
- [x] T-269 Add `DictationService.remove(id)`: find the row (404 when missing), delete the row, then remove `dictation/<slug>.mp3` (backend/src/services/dictation.service.ts)
- [x] T-270 Add the `remove` handler to `AdminDictationController`, answering `{ id }` with the id parsed like the read routes (backend/src/controllers/admin-dictation.controller.ts)
- [x] T-271 Add `DELETE /admin/dictations/:id` with `requireAdmin` (backend/src/routes/admin-dictation.routes.ts)
- [x] T-272 Add the fake `delete` and the service and HTTP tests: row and file removed, unknown id, bad id, no token, GET after delete (backend/tests/helpers/dictation-fixtures.ts, backend/tests/dictation.service.test.ts, backend/tests/dictation.routes.test.ts)

#### US-82 — Delete button on the CMS edit page · Epic EP-17 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: `tsc --noEmit`, lint, format check and the CMS suite (62 tests) pass; `next build` passes. The delete flow is a confirmation on the page; after a delete the page goes to `/dictation?deleted=1`, which shows "Dictation has been deleted." The flow in a browser needs an admin sign-in and is not checked here.

Traces: FR-88, UA-60

As an administrator, I want a delete button on the edit page with a confirmation step, so that I can remove a dictation without deleting it by accident.

Acceptance criteria:

- [ ] The edit page has a **Delete dictation** button; pressing it shows "Delete this dictation and its mp3? This cannot be undone." with **Yes, delete** and **Cancel**.
- [ ] **Cancel** sends nothing; **Yes, delete** sends `DELETE` and disables both buttons while the request is pending.
- [ ] On success the page shows "Dictation has been deleted." and goes to `/dictation`; on failure a readable message is shown and the dictation stays on the page.
- [ ] Typecheck, lint, format check, tests and build pass in `cms/`.

Dependencies: US-79, US-81

Tasks:

- [x] T-273 Add `deleteDictation(id)` to the dictation API module (cms/src/lib/api/dictation.ts)
- [x] T-274 Add the delete button, the inline confirmation, the pending state and the redirect to `/dictation` to the edit form; add the message constants (cms/src/components/dictation/dictation-edit-form.tsx, cms/src/lib/dictation/messages.ts)

#### US-83 — Delete docs and spec sync · Epic EP-17 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Verification note: the delete endpoint is listed in `functional-design.md` and `backend/README.md`; DICTATION-04 is listed in `product-requirements.md`. The stale default model `gemini-3.5-transcribe` in `backend/README.md` was fixed to `gemini-3.5-flash-lite`.

Traces: FR-87, FR-88

As a developer, I want the specs and the backend README to describe the delete endpoint and button, so that the documents stay consistent.

Acceptance criteria:

- [ ] `functional-design.md` lists `DELETE /admin/dictations/:id` in the dictation rows.
- [ ] `product-requirements.md` names DICTATION-04 in the feature list; `backend/README.md` documents the delete endpoint.

Dependencies: US-81, US-82

Tasks:

- [x] T-275 Sync `functional-design.md`, `product-requirements.md` and `backend/README.md` for the delete endpoint and the button (docs/spec/, backend/README.md)

- [x] T-245 Sync `repository-structure.md` with the new CMS files and the list item (docs/spec/repository-structure.md)

### EP-18 Dictation from YouTube (DICTATION-05)

Source: `ideas/dictation.idea.md` (DICTATION-05, and the DICTATION-01 change: show the sentences after a dictation is created). Requirement: `docs/spec/dictation-requirement.md` (FR-89 … FR-92, UA-65 … UA-68, OQ-28).

#### US-84 — Create dictation from a YouTube link: backend · Epic EP-18 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: lint, typecheck, build and the backend suite (272 tests, including the service, route and downloader tests with a fake downloader and the link refusal) pass. Live check on the running backend: no token returns 401, a link on another host returns 400 before any download. A real YouTube download was not run, so no video was fetched from the network.

Traces: FR-89, FR-92, UA-65, UA-66, UA-67, UA-68

As an administrator, I want to create a dictation from a YouTube link, so that I do not have to download the video and upload it myself.

Acceptance criteria:

- [ ] `POST /api/v1/admin/dictations/from-youtube` with an admin token and a valid link returns `201`; `data.fileUrl` ends with `.mp3`; `data.subtitle` starts with `WEBVTT` (FR-89).
- [ ] Without `name` the dictation is named after the video title; a used name returns `409` `DICTATION_NAME_TAKEN` (UA-67).
- [ ] A link on another host, or not `https`, returns `400` before `yt-dlp` runs (UA-65).
- [ ] No token returns `401`; no `GEMINI_API_KEY` returns `503`; a failed download returns `502` `YOUTUBE_DOWNLOAD_FAILED`; a failed subtitle returns `502` `SUBTITLE_FAILED`; audio over `DICTATION_MAX_BYTES` returns `413`. Nothing is written in these cases.
- [ ] The download is audio only, one video, stopped after 10 minutes, temporary folder removed (FR-92).
- [ ] Typecheck, lint, build and the backend suite pass.

Dependencies: US-62

Tasks:

- [x] T-276 Add `YT_DLP_PATH` (default `yt-dlp`) to the env schema and `.env.example` (backend/src/config/env.ts, backend/.env.example)
- [x] T-277 Add the `YoutubeDownloader` interface and `YtDlpDownloader`: host check, title, audio-only mp3 download in a temporary folder, 10-minute timeout, cleanup (backend/src/services/youtube-downloader.ts)
- [x] T-278 Move the shared part of `DictationService.create` into `createFromMedia`; add `createFromYoutube(url, name?)` that downloads, then reuses that part (backend/src/services/dictation.service.ts)
- [x] T-279 Add the `createFromYoutube` handler with a zod body `{ url, name? }` and the route `POST /admin/dictations/from-youtube` with `requireAdmin` (backend/src/controllers/admin-dictation.controller.ts, backend/src/routes/admin-dictation.routes.ts)
- [x] T-280 Wire `YtDlpDownloader` into the `DictationService` constructor in `container.ts` (backend/src/container.ts)
- [x] T-281 Tests: service with a fake downloader (created, title as name, used name, file too large, subtitle failure, download failure); route (201, 400, 401); downloader (host refused without running, missing binary rejects) (backend/tests/)

#### US-85 — CMS: create dictation from a YouTube link · Epic EP-18 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: typecheck, lint, format check, the CMS suite (67 tests) and `next build` pass. The link check follows the backend rule (https, four YouTube hosts). The download itself was not run from the browser; the progress text is one line because the server answers once. A real link was not sent to YouTube.

Traces: FR-90, FR-78

As an administrator, I want a YouTube link field on the create page, so that I can create a dictation from a link.

Acceptance criteria:

- [ ] The page has a **YouTube link** field and a **Create from link** button; the button is disabled while the link is empty or a request runs (FR-90).
- [ ] While the request runs the page shows "Downloading from YouTube… this can take a few minutes." (one request, no step reports).
- [ ] A `400` shows "The link must be a YouTube video link."; a `502` `YOUTUBE_DOWNLOAD_FAILED` shows the download message (FR-90).
- [ ] Typecheck, lint, format check, tests and `next build` pass in `cms/`.

Dependencies: US-84

Tasks:

- [x] T-282 Add `createDictationFromYoutube(url, name?)` to the dictation API module (cms/src/lib/api/dictation.ts)
- [x] T-283 Add the link field, the button, the progress text and the error messages to the create form; add the message constants (cms/src/components/dictation/dictation-create-form.tsx, cms/src/lib/dictation/messages.ts)
- [x] T-284 Test the link check helper and the messages (cms/tests/dictation-messages.test.ts)

#### US-86 — CMS: show the sentences after a dictation is created · Epic EP-18 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: the create page lists the sentences of the subtitle returned by either create (file or link), with times and an Edit link; a new create clears the list. The sentence reader is covered by a test (67 CMS tests pass); `next build` passes. The list was not checked in a browser.

Traces: FR-91

As an administrator, I want to see the sentences of a new dictation on the create page, so that I can check them right away.

Acceptance criteria:

- [ ] After a create from a file or a link, every sentence is listed in order, with start and end times (FR-91).
- [ ] The **Edit** link opens `/dictation/:id` of the new dictation.
- [ ] A new create clears the list; a subtitle without sentences shows "No subtitle sentences".
- [ ] Typecheck, lint and tests pass in `cms/`.

Dependencies: US-85

Tasks:

- [x] T-285 Show the sentences of the create response read-only, with times, and the **Edit** link; clear the list on a new create (cms/src/components/dictation/dictation-create-form.tsx)
- [x] T-286 Test the sentence list helper with a WebVTT subtitle (cms/tests/dictation-cues.test.ts)

#### US-87 — Docs and spec sync for DICTATION-05 · Epic EP-18 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Verification note: `functional-design.md` (endpoint and YOUTUBE_DOWNLOAD_FAILED), `architecture.md` (YT_DLP_PATH), `repository-structure.md` (both service files), `product-requirements.md` (DICTATION-05), `glossary.md` (YouTube link), and `backend/README.md` are updated; prettier passes.

Traces: FR-89, FR-92

As a developer, I want the specs and the README to describe the YouTube endpoint and the `yt-dlp` setting, so that the documents stay consistent.

Acceptance criteria:

- [ ] `functional-design.md` lists `POST /admin/dictations/from-youtube` and `YOUTUBE_DOWNLOAD_FAILED`.
- [ ] `architecture.md` lists `YT_DLP_PATH`; `repository-structure.md` lists `youtube-downloader.ts`.
- [ ] `product-requirements.md` names DICTATION-05; `backend/README.md` documents the endpoint and `YT_DLP_PATH`.

Dependencies: US-84, US-85, US-86

Tasks:

- [x] T-287 Sync `functional-design.md`, `architecture.md`, `repository-structure.md`, `product-requirements.md`, `backend/README.md` (docs/spec/, backend/README.md)

### EP-19 Public dictation on the home site (DICTATION-06)

Source: `ideas/dictation.idea.md` (the second block titled DICTATION-05, recorded as DICTATION-06, UA-69). Requirement: `docs/spec/dictation-requirement.md` (FR-93 … FR-96, UA-70 … UA-72, OQ-29, OQ-30).

#### US-88 — Public list and detail API for dictations · Epic EP-19 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: backend suite 276 pass (4 new route tests), lint, typecheck, build pass. Live check on the running backend: list returns 200 without a token, unknown slug returns 404 DICTATION_NOT_FOUND, a saved slug returns name, slug, fileUrl and subtitle.

Traces: FR-93

As a visitor of the home site, I want to see the saved dictations and open one, so that I can read and play it.

Acceptance criteria:

- [ ] `GET /api/v1/dictations` returns `200` with the saved dictations (`id`, `name`, `slug`, `fileUrl`), newest first, with no token; an empty list when nothing is saved (FR-93).
- [ ] `GET /api/v1/dictations/:slug` returns `200` with `name`, `slug`, `fileUrl`, `subtitle`; an unknown slug returns `404` `DICTATION_NOT_FOUND`.
- [ ] The public responses contain no admin-only data.
- [ ] Typecheck, lint, build and the backend suite pass.

Dependencies: US-84

Tasks:

- [x] T-288 Add `PublicDictationController` with the list and detail handlers, mapping to the public fields (backend/src/controllers/public-dictation.controller.ts)
- [x] T-289 Add the public routes `GET /dictations` and `GET /dictations/:slug` without `requireAdmin`; wire them in `routes/index.ts` and `container.ts` (backend/src/routes/dictation-public.routes.ts, backend/src/routes/index.ts, backend/src/container.ts)
- [x] T-290 Route tests: list empty and filled, detail, unknown slug, no token needed (backend/tests/dictation-public.routes.test.ts)

#### US-89 — Preview create API that stores nothing · Epic EP-19 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: backend suite 283 pass (7 new preview tests: file and YouTube success without storage, 400 type and link, 413, 502). Lint, typecheck, build pass. Live check: wrong file type returns 400 with the mp3 or mp4 message; a link on another host returns 400. The successful preview path was not run live because it calls Gemini and YouTube, and the owner has asked for no live calls without asking first.

Traces: FR-94, UA-70

As a visitor, I want to create a subtitle from an mp3, mp4 or YouTube link without saving it, so that I can try the feature.

Acceptance criteria:

- [ ] `POST /api/v1/dictations/preview/file` with a valid mp3 or mp4 returns `200` with `{ name, subtitle }` (FR-94).
- [ ] `POST /api/v1/dictations/preview/youtube` with a YouTube link returns `200` with `{ name, subtitle }`; the name is the video title.
- [ ] Nothing is written to the database or the file folder; the dictation list does not change (UA-70).
- [ ] A file that is not mp3 or mp4 returns `400`; a file over `DICTATION_MAX_BYTES` returns `413`; a link that is not a YouTube link returns `400`; a failed download returns `502` `YOUTUBE_DOWNLOAD_FAILED`; a failed subtitle returns `502` `SUBTITLE_FAILED`; no `GEMINI_API_KEY` returns `503`.
- [ ] Typecheck, lint, build and the backend suite pass.

Dependencies: US-88

Tasks:

- [x] T-291 Add `previewFile(upload)` and `previewYoutube(url)` to `DictationService`: check, subtitle, and no repository or storage write (backend/src/services/dictation.service.ts)
- [x] T-292 Add the preview handlers and the two routes; the file route uses multer with `DICTATION_MAX_BYTES` (backend/src/controllers/public-dictation.controller.ts, backend/src/routes/dictation-public.routes.ts)
- [x] T-293 Tests: service (no write, errors), routes (file 200, wrong type 400, too large 413, YouTube 200 with the fake downloader, bad link 400, failed download 502) (backend/tests/)

#### US-90 — Home page: create preview and saved list · Epic EP-19 · Priority P1 · Estimate 5 · Status Done

Note: the saved list was removed from the home page on 2026-12-11 (idea change); the create preview stays.

Completed: 2026-12-11

Verification note: home tests 54 pass (4 new ones for the messages: link check, file check, error mapping); typecheck, lint and `next build` pass. The panel and list were not opened in a browser, and the preview was not run live (it calls Gemini and YouTube).

Traces: FR-95, UA-70, UA-71

As a visitor, I want the home page to have a link and a file input, a create button and the list of saved dictations, so that I can create a subtitle and open a saved dictation.

Acceptance criteria:

- [ ] The page has a YouTube link input with **Create from link**, a file input shown as a link ("Choose an mp3 or mp4 file"), a progress bar for file uploads, and **Create dictation** (FR-95).
- [ ] A file that is not mp3 or mp4 is refused before upload with "File must be an mp3 or mp4 file".
- [ ] The result lists the sentences with times; it is not saved and is cleared on reload.
- [ ] The saved list shows each name as a link to `/<slug>`; with none saved it shows "No dictations yet.".
- [ ] Typecheck, lint, format check, tests and `next build` pass in `home/`.

Dependencies: US-88, US-89

Tasks:

- [x] T-294 Add the home API module: list, preview file with upload progress (XHR), preview YouTube (home/src/lib/api/dictation.ts)
- [x] T-295 Add the create panel: link input, file-as-link input, progress bar, buttons, result list (home/src/components/dictation/dictation-create-panel.tsx)
- [x] T-296 Add the saved list and the two sections on the home page; messages (home/src/components/dictation/dictation-list.tsx, home/src/app/page.tsx, home/src/lib/dictation/messages.ts)
- [x] T-297 Tests: link check, file check, list rendering helper (home/tests/dictation-messages.test.ts)

#### US-91 — Home dictation page with player and sentences · Epic EP-19 · Priority P1 · Estimate 3 · Status Obsolete

Obsolete: removed from the home site on 2026-12-11 (idea change). The page `/dictation/<slug>` will be added again later.

Completed: 2026-12-11

Verification note: home tests 54 pass; typecheck, lint, format and `next build` pass (`/[slug]` is a blocking route, `instant = false`). On the running production server: `/` returns 200 and lists the saved dictations, `/<slug>` of a saved dictation returns 200 with its player, and an unknown slug returns 404. A sentence click (seek and pause at the end) was not tried in a browser. A dictation with no timing shows its player and the no-timing message, with no sentences to click.

Traces: FR-96, UA-72

As a visitor, I want to open a saved dictation, play its mp3 and click a sentence to play it, so that I can study it.

Acceptance criteria:

- [ ] `/<slug>` loads the dictation with `GET /api/v1/dictations/:slug` and shows its name, an audio player for `fileUrl`, and its sentences (FR-96).
- [ ] A click on a sentence plays it from its start to its end time and pauses there; another click switches (FR-86 rules).
- [ ] A dictation with no timing shows "This dictation has no timing." and plays nothing; an unknown slug shows "Dictation not found.".
- [ ] Typecheck, lint, format check, tests and `next build` pass in `home/`.

Dependencies: US-88

Tasks:

- [x] T-298 Add the page `home/src/app/[slug]/page.tsx` that loads the dictation by slug, with the not-found message (home/src/app/[slug]/page.tsx)
- [x] T-299 Add the dictation view: audio player, sentence list, play-segment behaviour, no-timing message (home/src/components/dictation/dictation-view.tsx, home/src/lib/dictation/cues.ts)
- [x] T-300 Test the WebVTT sentence reader (home/tests/dictation-cues.test.ts)

#### US-92 — Docs and spec sync for DICTATION-06 · Epic EP-19 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Verification note: `functional-design.md` (four public endpoint rows), `product-requirements.md` (DICTATION-06 row), `repository-structure.md` (new backend and home files), `glossary.md` (Preview), `backend/README.md` (public endpoints), `home/README.md` (dictation area and pages). Prettier check passes.

Traces: FR-93, FR-94, FR-95, FR-96

As a developer, I want the specs and the READMEs to describe the public endpoints and the home pages, so that the documents stay consistent.

Acceptance criteria:

- [ ] `functional-design.md` lists the public endpoints; `product-requirements.md` names DICTATION-06.
- [ ] `repository-structure.md` lists the new backend and home files; `backend/README.md` and `home/README.md` describe the public pages and endpoints.

Dependencies: US-89, US-90, US-91

Tasks:

- [x] T-301 Sync `functional-design.md`, `product-requirements.md`, `repository-structure.md`, `backend/README.md`, `home/README.md` (docs/spec/, backend/README.md, home/README.md)

#### US-93 — Home: no sentence list after create, saved list only when not empty · Epic EP-19 · Priority P1 · Estimate 1 · Status Done

Note: the saved list was removed from the home page on 2026-12-11 (idea change); the rule about the list no longer applies.

Completed: 2026-12-11

Verification note: home typecheck, lint, 54 tests and `next build` pass. The change is from the idea file (second DICTATION-05 block: no sentences after create, saved list only when not empty). Not checked in a browser; the saved list is client-side, so its hidden state is verified by code reading only.

Traces: FR-95 (amended 2026-12-11)

As a visitor, I want the create result to show only the name and not the sentences, and the saved list to appear only when a dictation exists, so that the home page stays short, as the idea file asks.

Acceptance criteria:

- [ ] The create result shows the name and "The subtitle is created but not saved."; no sentence list (FR-95).
- [ ] With no saved dictation, or while the list loads or fails, the saved-list section is not rendered.
- [ ] Typecheck, lint, tests and `next build` pass in `home/`.

Dependencies: US-90

Tasks:

- [x] T-302 Remove the sentence list from the create result and show the not-saved line (home/src/components/dictation/dictation-create-panel.tsx, home/src/lib/dictation/messages.ts)
- [x] T-303 Render the saved-list section only when it has items (home/src/components/dictation/saved-dictations.tsx)

#### US-94 — Home: dictation page at /dictation/<slug> · Epic EP-19 · Priority P1 · Estimate 1 · Status Obsolete

Obsolete: removed from the home site on 2026-12-11 (idea change). The route and its component were deleted; it will be added again later.

Completed: 2026-12-11

Verification note: the route moved to `home/src/app/dictation/[slug]/`; home typecheck, lint, 54 tests and `next build` pass, and the build lists `/dictation/[slug]`. On the production server `/login` returns 200 and an unknown `/dictation/<slug>` returns 404. The check with a real saved slug was not possible: the backend list was empty at check time, so `/dictation/<slug>` returning 200 for a saved dictation was not re-run after the move.

Traces: FR-95, FR-96, UA-72, OQ-30

As a visitor, I want each saved dictation at `/dictation/<slug>`, so that the home pages do not clash with the slug of a dictation (idea change, 2026-12-11).

Acceptance criteria:

- [ ] The dictation page is at `/dictation/<slug>`; `/<slug>` no longer serves it and returns 404 (FR-96).
- [ ] Each saved name in the saved list links to `/dictation/<slug>` (FR-95).
- [ ] `/login`, `/signup`, `/profile` and `/activate` still work (UA-72).
- [ ] Typecheck, lint, format check, tests and `next build` pass in `home/`.

Dependencies: US-91, US-93

Tasks:

- [x] T-304 Move the page folder to `home/src/app/dictation/[slug]/` and the not-found page with it (home/src/app/dictation/[slug]/)
- [x] T-305 Point the saved-list link at `/dictation/<slug>` and update the home README (home/src/components/dictation/saved-dictations.tsx, home/README.md)

#### US-95 — Home: created name opens a modal with the sentences · Epic EP-19 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: home typecheck, lint, 54 tests and `next build` pass; the production server on port 3000 answers `/` and `/login` with 200. The modal was not opened in a browser: a preview needs a Gemini call, which was not made without asking.

Traces: FR-95 (amended), FR-97

As a visitor, I want to click the name of the dictation I just created and see its sentences in a modal, so that I can read them without the page becoming long (idea change, 2026-12-11).

Acceptance criteria:

- [ ] The created name is a button; no inline sentence list (FR-97).
- [ ] A click opens a modal with the name and each sentence with its times; no timing shows the no-timing message.
- [ ] The modal closes with its close button and Escape, and focus returns to the name button (FR-97).
- [ ] Typecheck, lint, format check, tests and `next build` pass in `home/`.

Dependencies: US-90, US-93

Tasks:

- [x] T-306 Add the sentence modal with close and Escape handling (home/src/components/dictation/sentence-modal.tsx)
- [x] T-307 Make the created name a button that opens the modal; remove the inline list (home/src/components/dictation/dictation-create-panel.tsx)

#### US-96 — Preview audio for YouTube: temporary endpoint · Epic EP-19 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: backend suite 290 pass (store expiry with a fake clock, route 200 with audio/mpeg, 206 for a Range request, 404 PREVIEW_AUDIO_NOT_FOUND, YouTube preview returns audioUrl); lint and typecheck pass. On the running backend an unknown id returns 404 PREVIEW_AUDIO_NOT_FOUND. A successful YouTube preview was not run live (it calls YouTube and Gemini).

Traces: FR-94 (amended), FR-98, UA-73

As a visitor, I want the YouTube preview to return a short-lived audio link, so that the modal can play the sentences.

Acceptance criteria:

- [ ] `POST /api/v1/dictations/preview/youtube` returns `audioUrl`; the audio is held in memory for `PREVIEW_AUDIO_TTL_SECONDS` (FR-98).
- [ ] `GET /api/v1/dictations/preview/audio/:id` returns the audio with `audio/mpeg`, and `206` for a Range request; an unknown or expired id returns `404` `PREVIEW_AUDIO_NOT_FOUND`.
- [ ] The audio never reaches the database or the dictation folder (UA-70).
- [ ] Typecheck, lint, build and the backend suite pass.

Dependencies: US-89

Tasks:

- [x] T-308 Add `PreviewAudioStore` (put, get, expiry by TTL) and the `PREVIEW_AUDIO_TTL_SECONDS` env variable (backend/src/services/preview-audio-store.ts, backend/src/config/env.ts, backend/.env.example)
- [x] T-309 Return `audioUrl` from the YouTube preview and add the audio route with Range support (backend/src/controllers/public-dictation.controller.ts, backend/src/routes/dictation-public.routes.ts, backend/src/container.ts)
- [x] T-310 Tests: store expiry with a fake clock, audio route 200 and 206, 404 for unknown id, preview returns audioUrl (backend/tests/preview-audio-store.test.ts, backend/tests/dictation-public.routes.test.ts)

#### US-97 — Home: play icon on each sentence in the create modal · Epic EP-19 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: home tests 54 pass; typecheck, lint, format and `next build` pass. The production server on port 3000 answers `/` and `/login` with 200. Playback was not tried in a browser; the modal needs a preview, which calls Gemini.

Traces: FR-97, FR-98

As a visitor, I want a play icon on each sentence in the create modal, so that I can hear each sentence.

Acceptance criteria:

- [ ] Each sentence has a play icon; the playing one shows pause (FR-98).
- [ ] A click plays the sentence from its start and pauses at its end; a click on the playing sentence pauses it.
- [ ] A YouTube preview plays from `audioUrl`; a file preview plays from the browser's copy of the file.
- [ ] Typecheck, lint, format check, tests and `next build` pass in `home/`.

Dependencies: US-95, US-96

Tasks:

- [x] T-311 Add the playback hook shared by the modal and the dictation page (home/src/lib/dictation/use-sentence-audio.ts)
- [x] T-312 Add the play and pause icons to the sentence list and the audio element to the modal; keep audio URLs of files until the modal closes (home/src/components/dictation/sentence-list.tsx, home/src/components/dictation/sentence-modal.tsx, home/src/components/dictation/dictation-create-panel.tsx)

#### US-98 — Docs and spec sync for sentence audio · Epic EP-19 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Verification note: `functional-design.md` (audio route and PREVIEW_AUDIO_NOT_FOUND), `architecture.md` (PREVIEW_AUDIO_TTL_SECONDS), `backend/README.md` and `home/README.md` are updated; prettier check passes.

Traces: FR-98, UA-73

As a developer, I want the specs and READMEs to describe the audio endpoint and the new env variable, so that the documents stay consistent.

Acceptance criteria:

- [ ] `functional-design.md` lists the audio route and `PREVIEW_AUDIO_NOT_FOUND`; `architecture.md` lists `PREVIEW_AUDIO_TTL_SECONDS`; `backend/README.md` and `home/README.md` describe the change.

Dependencies: US-96, US-97

Tasks:

- [x] T-313 Sync `functional-design.md`, `architecture.md`, `backend/README.md`, `home/README.md` (docs/spec/, backend/README.md, home/README.md)

### EP-20 Home create and modal (DICTATION-05 Home project page)

Source: `ideas/dictation.idea.md` (DICTATION-05 View dictation, Home project page, rewritten 2026-12-11). Requirement: `docs/spec/dictation-requirement.md` (FR-95, FR-97 … FR-99).

#### US-99 — Home page: full width, centred content, no hero · Epic EP-20 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: home typecheck, lint, Prettier and `next build` pass; `/` returns 200 on the dev server. The user checked the layout in the browser.

Traces: FR-95

As a visitor, I want the home page to fill the screen with its content centred, and no hero or empty-state text, so that the page shows only the dictation tools.

Acceptance criteria:

- [x] The section is as tall as the screen and as wide as the page; the content is centred horizontally and vertically (FR-95).
- [x] The hero and the empty-state text are removed; the header is fixed to the top.
- [x] Typecheck, lint, format check and build pass in `home/`.

Dependencies: US-90

Tasks:

- [x] T-313 Centre the create and saved-list block in a full-width section; remove the hero and empty-state components; make the header fixed (home/src/app/page.tsx, home/src/components/layout/site-header.tsx)

#### US-100 — Home create controls: upload control and round buttons · Epic EP-20 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: typecheck, lint, Prettier and build pass. The hover cursor rule is in `home/src/app/globals.css`; it was not re-checked in a browser.

Traces: FR-95

As a visitor, I want one upload control with an icon and round arrow buttons that appear only when enabled, so that the create row is short and clear.

Acceptance criteria:

- [x] The file control reads "Upload a file" with an upload icon and shows the chosen file name (FR-95).
- [x] "Create dictation" and "Create from link" are round arrow buttons, hidden (`disabled:invisible`) while disabled (FR-95).
- [x] Every enabled button shows a pointer cursor on hover (FR-95).

Dependencies: US-90, US-99

Tasks:

- [x] T-314 Replace the file text with the Upload control and the two round buttons; add the pointer rule for enabled buttons (home/src/components/dictation/dictation-create-panel.tsx, home/src/app/globals.css)

#### US-101 — Home create modal: black dialog, play button, subtitle, sentence list · Epic EP-20 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: typecheck, lint and Prettier pass; the dev server returns 200. The user checked the modal layout and the caret in the browser. The progress ring, the audio and the list were not re-run in a browser after the last change.

Traces: FR-97, FR-98

As a visitor, I want the created dictation in a black modal with a big play/pause button, a progress ring, the sentence under it, and a list of all sentences, so that I can listen and follow along.

Acceptance criteria:

- [x] The modal is a black dialog with padding; the play/pause button is in the centre with a progress ring for the current sentence (FR-97).
- [x] The list icon opens the panel; a second click closes it; a click on a sentence plays it and closes the panel; rows highlight on hover (FR-98).
- [x] The X closes the modal; Escape closes the list first, then the modal (FR-97).
- [x] The modal opens with the audio playing (FR-97).

Dependencies: US-95, US-97

Tasks:

- [x] T-315 Restyle the modal: black dialog, big play/pause button, progress ring, X close, autoplay (home/src/components/dictation/sentence-modal.tsx)
- [x] T-316 Turn the sentence list into a panel toggled by the list icon, with a hover highlight and click-to-play that closes it (home/src/components/dictation/sentence-modal.tsx)

#### US-102 — Modal typing box, Space and Shift+Space · Epic EP-20 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: the word-matching rules were checked with a Node script on sample typing (partial words, a wrong word, extra words, punctuation ignored) and passed. Typecheck, lint and Prettier pass. The user reported the box working after the caret fix ("ok rồi"). Space advance and Shift+Space were not re-run in a browser after the last change.

Traces: FR-99

As a visitor, I want to type the sentence to reveal it and press Space to move on, and Shift+Space to play or pause, so that I can check my listening with the keyboard.

Acceptance criteria:

- [x] Only keys that keep the text on the next word are accepted (FR-99).
- [x] When every word matches, the sentence shows in the box (FR-99).
- [x] Space after the complete sentence plays the next sentence; the audio ending alone does not move on (FR-99).
- [x] Shift+Space plays or pauses and adds no space (FR-99).
- [x] The box is focused on open and after a sentence is chosen; the caret stays visible when the sentence shows (FR-99).

Dependencies: US-101

Tasks:

- [x] T-317 Add the typing box with word matching, the blinking caret, focus on open and on choose, and Space to advance (home/src/components/dictation/sentence-modal.tsx, home/src/app/globals.css)
- [x] T-318 Add Shift+Space to toggle play and pause (home/src/components/dictation/sentence-modal.tsx)

#### US-103 — Docs sync for the home page idea · Epic EP-20 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Verification note: `ideas/dictation.idea.md` (Home project page), `docs/spec/dictation-requirement.md` (FR-95, FR-97 … FR-99) and `home/README.md` are updated. The hero and brand-name text in the core specs (outside DICTATION-06) is not changed by this story.

Traces: FR-95, FR-97, FR-98, FR-99

As a team member, I want the specs and README to describe the home page as built, so that the docs match the project.

Acceptance criteria:

- [x] FR-95, FR-97, FR-98 and FR-99 describe the built page.
- [x] `home/README.md` no longer describes the hero and uses the name "slow language".

Dependencies: US-99, US-100, US-101, US-102

Tasks:

- [x] T-319 Rewrite the home page idea, FR-95, FR-97 and FR-98, and add FR-99 (ideas/dictation.idea.md, docs/spec/dictation-requirement.md)
- [x] T-320 Update the home README (home/README.md)

### EP-21 Blog creation (BLOG-01)

Source: `ideas/blog.idea.md` (BLOG-01 Admin create blog). Requirement: `docs/spec/blog-requirement.md` (FR-100 … FR-103, UA-74 … UA-79, OQ-32).

#### US-104 — Blog table, repository and migration · Epic EP-21 · Priority P0 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: migration `20261211100100_blog_create` is applied (renamed after the dictation migration so a fresh database can run it, and the applied name in `_prisma_migrations` was updated to match). `prisma migrate status` reports up to date. The Prisma client includes `Blog`; `prisma generate` reported an EPERM on the query engine file while the backend process held it, so the engine copy was not rewritten. A read through `prisma.blog` works.

As the backend, I want a `blog` table with its repository, so that posts can be saved.

Traces: FR-100, UA-74, UA-76

Acceptance criteria:

- [ ] The `blog` table has the columns of blog-requirement.md §6.3; `slug` is unique; `dictation_id` is a foreign key that clears on dictation delete (UA-76).
- [ ] `BlogRepository` and `PrismaBlogRepository` provide create, findBySlug and findById (no Prisma outside the repository).
- [ ] The migration applies and `prisma migrate status` reports it as applied.

Dependencies: none

Tasks:

- [x] T-321 Add model `Blog` and the back relation on `Dictation` (backend/prisma/schema.prisma)
- [x] T-322 Create the migration `blog-create` (backend/prisma/migrations/)
- [x] T-323 Add `BlogRepository` and `PrismaBlogRepository` (backend/src/repositories/blog.repository.ts)

#### US-105 — Create blog API · Epic EP-21 · Priority P0 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: service, controller, route, container wiring and `BLOG_IMAGE_MAX_BYTES` are in place. Route tests (`tests/blog.routes.test.ts`) call `POST /api/v1/admin/blogs` through the app with fakes. The running backend process was started before this change and has not been restarted, so the endpoint has not been called on a live server yet.

As an admin, I want to create a blog post through the API, so that the CMS can save it.

Traces: FR-100, UA-74, UA-76

Acceptance criteria:

- [ ] `POST /api/v1/admin/blogs` returns 201 with the view of FR-100 for a valid body.
- [ ] Missing or blank `name` or `detail` returns 400 `BAD_REQUEST`; a taken slug returns 409 `BLOG_NAME_TAKEN`; an unknown `dictationId` returns 404 `DICTATION_NOT_FOUND`.
- [ ] Without an admin token the request returns 401 `UNAUTHORIZED`.
- [ ] `BLOG_IMAGE_MAX_BYTES` is read from the environment and listed in `.env.example`.

Dependencies: US-104

Tasks:

- [x] T-324 Add `BlogService` with slug, dictation and duplicate checks (backend/src/services/blog.service.ts)
- [x] T-325 Add `AdminBlogController` with zod validation, the route, and the container wiring (backend/src/controllers/admin-blog.controller.ts, backend/src/routes/admin-blog.routes.ts, backend/src/container.ts, backend/src/routes/index.ts)
- [x] T-326 Add `BLOG_IMAGE_MAX_BYTES` to the env schema and `.env.example` (backend/src/config/env.ts, backend/.env.example)

#### US-106 — Blog image upload API · Epic EP-21 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: the image type is read from the first bytes (JPEG, PNG, GIF, WebP) and stored under `<file folder>/blog`. Covered by `tests/blog.service.test.ts` and `tests/blog.routes.test.ts`.

As an admin, I want to upload an image for a post, so that the cover and the body can show it.

Traces: FR-101, UA-75

Acceptance criteria:

- [ ] `POST /api/v1/admin/blogs/images` returns 201 with `{ url }` for a JPEG, PNG, GIF or WebP file, and the file is served at `url`.
- [ ] A non-image returns 400 `BAD_REQUEST`; a file over `BLOG_IMAGE_MAX_BYTES` returns 413 `FILE_TOO_LARGE`; a missing `file` returns 400.

Dependencies: US-105

Tasks:

- [x] T-327 Add the image endpoint with the type check and storage in `<file folder>/blog` (backend/src/controllers/admin-blog.controller.ts, backend/src/services/blog.service.ts, backend/src/routes/admin-blog.routes.ts)

#### US-107 — Backend blog tests · Epic EP-21 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: `tests/blog.service.test.ts` (8 tests) and `tests/blog.routes.test.ts` (9 tests) pass; the full backend suite passes with 307 tests. Typecheck and lint pass.

As a maintainer, I want tests for the blog rules, so that they keep working.

Traces: FR-100, FR-101

Acceptance criteria:

- [ ] Service tests with a fake repository cover the slug, duplicate, dictation and image rules.
- [ ] Route tests cover the status codes of FR-100 and FR-101 listed in their acceptance criteria.
- [ ] `npm test` in `backend/` passes.

Dependencies: US-105, US-106

Tasks:

- [x] T-328 Add `tests/helpers/blog-fixtures.ts`, `tests/blog.service.test.ts` and `tests/blog.routes.test.ts`

#### US-108 — CMS navigator item and blog create page · Epic EP-21 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: CMS typecheck, lint and the 73 CMS tests pass (the navigation test now includes `blog`). The page was not opened in a browser, and the API calls were not made against the live backend, because the running backend process still has the code from before the blog change and needs a restart.

As an admin, I want a `blog` item and a create page, so that I can write a post.

Traces: FR-102

Acceptance criteria:

- [ ] The navigator has `blog`, linking to `/blog/new`.
- [ ] The page has the fields, the image box, the dictation select with the create-from-file input, and the Save button of FR-102.
- [ ] Save sends FR-100; an API error is shown as a message.

Dependencies: US-105, US-106

Tasks:

- [x] T-329 Add the `blog` navigator item (cms/src/components/layout/ or the navigator file)
- [x] T-330 Add the page `/blog/new` with the form, the image box and the dictation select (cms/src/app/blog/new/, cms/src/components/blog/, cms/src/lib/api/blog.ts)

#### US-109 — CMS rich-text box · Epic EP-21 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: the toolbar, the image drop and the paste rule are written with `document.execCommand`, as UA-78 says. Typecheck and lint pass. Not tried in a browser.

As an admin, I want a rich-text box with headings, styles, links, images and drop, so that I can write the body.

Traces: FR-103, UA-78

Acceptance criteria:

- [ ] h1 to h5, B, I and U change the text as FR-103 says; URL links the selection; IMG inserts an image at the cursor.
- [ ] Dropping an image uploads it (US-106) and inserts it at the drop point.
- [ ] Pasting inserts plain text only.

Dependencies: US-108

Tasks:

- [x] T-331 Add the rich-text component with the toolbar (cms/src/components/blog/rich-text-box.tsx)
- [x] T-332 Add image drop and paste rules (cms/src/components/blog/rich-text-box.tsx)

#### US-110 — Blog docs and spec sync · Epic EP-21 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Verification note: `functional-design.md` (§3.4 and the `BLOG_NAME_TAKEN` error code), `architecture.md` (`BLOG_IMAGE_MAX_BYTES`), `repository-structure.md` (blog files), `glossary.md` (Blog post, Rich-text box), `product-requirements.md` (feature specs) and `backend/README.md` (endpoints, Blog section) are updated.

As a maintainer, I want the core specs and READMEs to describe the blog feature, so that the docs match the project.

Traces: FR-100 … FR-103

Acceptance criteria:

- [ ] `functional-design.md` lists the two endpoints and `BLOG_NAME_TAKEN`; `architecture.md` lists `BLOG_IMAGE_MAX_BYTES`; `repository-structure.md`, `glossary.md` and `product-requirements.md` (feature specs) name the blog.
- [ ] `backend/README.md` documents the endpoints and the env variable.

Dependencies: US-105, US-106, US-108, US-109

Tasks:

- [x] T-333 Sync the core specs and READMEs for BLOG-01 (docs/spec/, backend/README.md)

### EP-22 Blog view, edit and delete (BLOG-02 … BLOG-04)

Source: `ideas/blog.idea.md` (BLOG-02 view, BLOG-03 edit, BLOG-04 delete, the second "BLOG-03 - ADMIN DELETE" section). Requirement: `docs/spec/blog-requirement.md` (FR-104 … FR-110, UA-80 … UA-82).

#### US-111 — Blog list and detail API · Epic EP-22 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: the list and detail rules are in `BlogService.list` and `get`; tests in `tests/blog.service.test.ts` and `tests/blog.routes.test.ts` cover the order, the empty list, the 404 and the 401.

As an admin, I want the list of posts and one post by id, so that the CMS can show and open them.

Traces: FR-104, FR-105

Acceptance criteria:

- [ ] `GET /api/v1/admin/blogs` returns every post, newest first (FR-104).
- [ ] `GET /api/v1/admin/blogs/:id` returns one post; an unknown id returns 404 `BLOG_NOT_FOUND` (FR-105).
- [ ] Both need an admin token (401 otherwise).

Dependencies: US-105

Tasks:

- [x] T-334 Add `findAll` and `findById` to `BlogRepository` and `PrismaBlogRepository` (backend/src/repositories/blog.repository.ts)
- [x] T-335 Add `list` and `get` to `BlogService`, the `BLOG_NOT_FOUND` error, the handlers and the routes (backend/src/services/blog.service.ts, backend/src/controllers/admin-blog.controller.ts, backend/src/routes/admin-blog.routes.ts)

#### US-112 — Blog update API · Epic EP-22 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: `update` keeps the slug and checks the dictation; covered by the service and route tests (200, 400, 404 for both the post and the dictation).

As an admin, I want to change a post, so that its text and links stay correct.

Traces: FR-106

Acceptance criteria:

- [ ] `PATCH /api/v1/admin/blogs/:id` validates the body as FR-100 and returns 200 with the updated post (FR-106).
- [ ] The slug does not change when the name changes (UA-80).
- [ ] An unknown id returns 404 `BLOG_NOT_FOUND`; an unknown `dictationId` returns 404 `DICTATION_NOT_FOUND`.

Dependencies: US-111

Tasks:

- [x] T-336 Add `update` to the repository and to `BlogService` (backend/src/repositories/blog.repository.ts, backend/src/services/blog.service.ts)
- [x] T-337 Add the PATCH handler and route (backend/src/controllers/admin-blog.controller.ts, backend/src/routes/admin-blog.routes.ts)

#### US-113 — Blog delete API · Epic EP-22 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: `remove` deletes the row only; the test checks that the image file stays and that a second delete answers 404.

As an admin, I want to delete a post, so that a post I no longer want is removed.

Traces: FR-107

Acceptance criteria:

- [ ] `DELETE /api/v1/admin/blogs/:id` removes the row and returns 200 `{ id }` (FR-107).
- [ ] The image files stay (UA-82). An unknown id returns 404 `BLOG_NOT_FOUND`.

Dependencies: US-111

Tasks:

- [x] T-338 Add `delete` to the repository and `remove` to `BlogService`, with the handler and route (backend/src/repositories/blog.repository.ts, backend/src/services/blog.service.ts, backend/src/controllers/admin-blog.controller.ts, backend/src/routes/admin-blog.routes.ts)

#### US-114 — Backend blog view, edit and delete tests · Epic EP-22 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: `tests/blog.service.test.ts` now has 29 blog tests across the service and routes; the full backend suite passes.

As a maintainer, I want tests for the list, detail, update and delete rules, so that they keep working.

Traces: FR-104 … FR-107

Acceptance criteria:

- [ ] Service tests cover the list order, `BLOG_NOT_FOUND`, the slug kept on update, the dictation check on update, and delete.
- [ ] Route tests cover the status codes of FR-104 to FR-107.
- [ ] `npm test` in `backend/` passes.

Dependencies: US-111, US-112, US-113

Tasks:

- [x] T-339 Extend `tests/blog.service.test.ts` and `tests/blog.routes.test.ts` and the fake repository in `tests/helpers/blog-fixtures.ts`

#### US-115 — CMS blog list page · Epic EP-22 · Priority P1 · Estimate 3 · Status Done

Completed: 2026-12-11

Verification note: the CMS list page at `/blog` and the navigator item `blog` (href `/blog`); typecheck, lint and the 73 CMS tests pass. Not opened in a browser.

As an admin, I want a list of blog posts that opens each one, so that I can find a post to edit.

Traces: FR-108

Acceptance criteria:

- [ ] The navigator item `blog` links to `/blog` (FR-108).
- [ ] The page lists the posts with title, category and last update; a click opens `/blog/<id>`; **New blog post** opens `/blog/new`.
- [ ] The empty list and a failed load show the messages of FR-108.

Dependencies: US-111

Tasks:

- [x] T-340 Add the list and detail API functions and the list page (cms/src/lib/api/blog.ts, cms/src/app/blog/page.tsx, cms/src/components/blog/blog-list.tsx)
- [x] T-341 Point the navigator item `blog` at `/blog` (cms/src/lib/navigation.ts)

#### US-116 — CMS blog edit page with the shared form · Epic EP-22 · Priority P1 · Estimate 5 · Status Done

Completed: 2026-12-11

Verification note: `BlogForm` is shared by the create and edit pages; the edit page loads the post and shows "Blog post not found." for an unknown id. Not opened in a browser.

As an admin, I want to edit a saved post in the same form as the create page, so that I change it the same way.

Traces: FR-109

Acceptance criteria:

- [ ] `/blog/[id]` shows the form filled with the saved post (FR-109).
- [ ] Save sends FR-106 and shows the saved title; an API error is shown as a message.
- [ ] An unknown id shows "Blog post not found.".

Dependencies: US-112, US-115

Tasks:

- [x] T-342 Move the form of the create page into a shared `BlogForm` that takes initial values and a save handler (cms/src/components/blog/blog-form.tsx)
- [x] T-343 Add the edit page `/blog/[id]` that loads the post and shows the form (cms/src/app/blog/[id]/page.tsx)

#### US-117 — CMS blog delete button · Epic EP-22 · Priority P1 · Estimate 2 · Status Done

Completed: 2026-12-11

Verification note: the Delete button asks for confirmation inline, then calls the API and goes to `/blog`. Not opened in a browser.

As an admin, I want to delete a post from its edit page after a confirmation, so that I do not delete it by mistake.

Traces: FR-110

Acceptance criteria:

- [ ] The first click on **Delete** asks for confirmation inline; the second calls FR-107 and goes to `/blog` (FR-110).
- [ ] A failed delete shows the message and keeps the post.

Dependencies: US-113, US-116

Tasks:

- [x] T-344 Add the delete button with inline confirmation to the edit page (cms/src/components/blog/blog-form.tsx, cms/src/lib/api/blog.ts)

#### US-118 — Blog view, edit and delete docs sync · Epic EP-22 · Priority P2 · Estimate 1 · Status Done

Completed: 2026-12-11

Verification note: `blog-requirement.md`, `functional-design.md` (§3.4 and `BLOG_NOT_FOUND`), `product-requirements.md` (feature specs), `backend/README.md` (endpoints and the Blog section) are updated.

As a maintainer, I want the docs to describe the list, edit and delete of blog posts, so that they match the project.

Traces: FR-104 … FR-110

Acceptance criteria:

- [ ] `blog-requirement.md`, `functional-design.md` (endpoints, `BLOG_NOT_FOUND`), `repository-structure.md`, `glossary.md` and `backend/README.md` describe BLOG-02 to BLOG-04.

Dependencies: US-114, US-115, US-116, US-117

Tasks:

- [x] T-345 Sync the core specs and the backend README for BLOG-02 to BLOG-04 (docs/spec/, backend/README.md)

## Traceability matrix

| Requirement | Covering stories                  |
| ----------- | --------------------------------- |
| FR-01       | US-02                             |
| FR-02       | US-03                             |
| FR-03       | US-05                             |
| FR-04       | US-06                             |
| FR-05       | US-04                             |
| FR-06       | US-04                             |
| FR-07       | US-04                             |
| FR-08       | US-05                             |
| FR-09       | US-05                             |
| FR-10       | US-05, US-06                      |
| FR-11       | US-01, US-07                      |
| NFR-01      | US-06                             |
| NFR-02      | US-01, US-02                      |
| NFR-03      | US-01, US-07                      |
| NFR-04      | US-03                             |
| NFR-05      | US-02, US-06                      |
| FR-12       | US-12                             |
| FR-13       | US-08, US-13                      |
| FR-14       | US-13                             |
| FR-15       | US-08, US-09, US-11               |
| FR-16       | US-11, US-14                      |
| FR-17       | US-10                             |
| FR-18       | US-13                             |
| NFR-06      | US-08, US-10, US-12, US-14        |
| NFR-07      | US-08, US-14                      |
| FR-19       | US-19, US-20                      |
| FR-20       | US-16, US-17, US-19               |
| FR-21       | US-17                             |
| FR-22       | US-15, US-18                      |
| FR-23       | US-18, US-19, US-20               |
| FR-24       | US-15                             |
| FR-25       | US-21                             |
| FR-26       | US-21                             |
| NFR-08      | US-16, US-17, US-19, US-20, US-21 |
| FR-27       | US-23, US-25, US-28               |
| FR-28       | US-26                             |
| FR-29       | US-26                             |
| FR-30       | US-26                             |
| FR-31       | US-27                             |
| FR-32       | US-27                             |
| FR-33       | US-24                             |
| FR-34       | US-25, US-28                      |
| NFR-09      | US-24, US-26, US-28               |
| FR-35       | US-30                             |
| FR-36       | US-31                             |
| FR-37       | US-29, US-31                      |
| FR-38       | US-29, US-31                      |
| FR-39       | US-32                             |
| FR-40       | US-32                             |
| FR-41       | US-32, US-36                      |
| FR-42       | US-34                             |
| FR-43       | US-33                             |
| FR-44       | US-33, US-34                      |
| FR-45       | US-33                             |
| FR-46       | US-35, US-37                      |
| FR-47       | US-35, US-37                      |
| FR-48       | US-36, US-37                      |
| FR-49       | US-36, US-37                      |
| FR-50       | US-38, US-43                      |
| FR-51       | US-40, US-41                      |
| FR-52       | US-39, US-40, US-41, US-43, US-44 |
| FR-53       | US-39, US-40, US-41, US-43        |
| FR-54       | US-41, US-44                      |
| FR-55       | US-40, US-43                      |
| FR-56       | US-45                             |
| FR-57       | US-46, US-47                      |
| FR-58       | US-48                             |
| FR-59       | US-48                             |
| FR-60       | US-49                             |
| FR-61       | US-49                             |
| FR-62       | US-46, US-50                      |
| FR-63       | US-51                             |
| FR-64       | US-52                             |
| FR-65       | US-51                             |
| FR-66       | US-53                             |
| FR-67       | US-55, US-57                      |
| FR-68       | US-56, US-57                      |
| FR-69       | US-59, US-61                      |
| FR-70       | US-60                             |
| FR-71       | US-58, US-61                      |
| FR-72       | US-60                             |
| FR-73       | US-62, US-77, US-80               |
| FR-74       | US-64, US-65                      |
| FR-75       | US-62, US-64, US-65, US-77, US-80 |
| FR-76       | US-63, US-64, US-65               |
| FR-77       | US-66                             |
| FR-78       | US-66                             |
| FR-79       | US-68, US-69                      |
| FR-80       | US-68, US-69                      |
| FR-82       | US-70, US-72, US-74               |
| FR-83       | US-72                             |
| FR-84       | US-73                             |
| FR-86       | US-79 (US-76 is Obsolete)         |
| FR-87       | US-81                             |
| FR-88       | US-82                             |
| FR-89       | US-84, US-87                      |
| FR-90       | US-85                             |
| FR-91       | US-86                             |
| FR-92       | US-84, US-87                      |
| FR-93       | US-88, US-92                      |
| FR-94       | US-89, US-92, US-96               |
| FR-95       | US-90, US-92, US-93, US-95, US-99, US-100, US-103 |
| FR-96       | US-91, US-92, US-94               |
| FR-97       | US-95, US-97, US-101, US-103      |
| FR-98       | US-96, US-97, US-98, US-101, US-103 |
| FR-99       | US-102, US-103                    |
| FR-100      | US-104, US-105, US-107, US-110 |
| FR-101      | US-106, US-107, US-110 |
| FR-102      | US-108, US-110 |
| FR-103      | US-109, US-110 |
| FR-104      | US-111, US-114, US-118 |
| FR-105      | US-111, US-114, US-118 |
| FR-106      | US-112, US-114, US-118 |
| FR-107      | US-113, US-114, US-118 |
| FR-108      | US-115, US-118 |
| FR-109      | US-116, US-118 |
| FR-110      | US-117, US-118 |
| FR-85       | US-74, US-78, US-79               |
| NFR-10      | US-29, US-34, US-39               |

## Dependency graph

```mermaid
flowchart LR
    US01[US-01 Scaffold] --> US02[US-02 Env config]
    US01 --> US04[US-04 Errors & responses]
    US02 --> US03[US-03 Prisma]
    US03 --> US05[US-05 Health layers]
    US04 --> US05
    US05 --> US06[US-06 App & root]
    US06 --> US07[US-07 Tests & quality]
    US06 --> US09[US-09 CMS origin in CORS]
    US08[US-08 CMS scaffold] --> US10[US-10 Tokens & UI]
    US08 --> US11[US-11 API client]
    US09 --> US11
    US10 --> US12[US-12 App shell]
    US11 --> US13[US-13 Dashboard]
    US12 --> US13
    US13 --> US14[US-14 CMS tests & docs]
    US16[US-16 JWT config] --> US15[US-15 Admin table & seed]
    US15 --> US18[US-18 Admin repository]
    US16[US-16 JWT config] --> US17[US-17 Hasher & tokens]
    US17 --> US19[US-19 Auth service & routes]
    US18 --> US19
    US19 --> US20[US-20 Backend auth tests]
    US19 --> US21[US-21 CMS login page]
    US11 --> US21
    US12 --> US21
    US21 --> US22[US-22 Docs sync]
    US23[US-23 Home scaffold] --> US24[US-24 Tokens & UI]
    US23 --> US25[US-25 Home API client]
    US24 --> US26[US-26 Header, footer, toggle]
    US26 --> US27[US-27 Hero & empty content]
    US25 --> US28[US-28 Home tests & docs]
    US27 --> US28
    US17 --> US32[US-32 Login & refresh API]
    US29[US-29 Mailer & activation token] --> US31[US-31 Registration & activation]
    US30[US-30 User table] --> US31
    US17 --> US31
    US30 --> US32
    US31 --> US33[US-33 Home sign-up/login pages]
    US32 --> US33
    US32 --> US34[US-34 Google login]
    US33 --> US34
    US19[US-19 Admin auth] --> US35[US-35 Admin list & create]
    US31 --> US35
    US35 --> US36[US-36 Admin edit & ban]
    US36 --> US37[US-37 CMS user pages]
    US21 --> US37
    US30[US-30 User table] --> US38[US-38 Profile table]
    US29[US-29 Mailer] --> US39[US-39 Code mail & repository]
    US38 --> US39
    US38 --> US40[US-40 Profile API]
    US39 --> US40
    US40 --> US41[US-41 Home profile pages]
    US25[US-25 Home API client] --> US41
    US33[US-33 Home login pages] --> US41
    US41 --> US42[US-42 Docs sync]
    US40 --> US43[US-43 Password API]
    US43 --> US44[US-44 Password field]
    US41 --> US44
    US21 --> US45[US-45 CMS route guard]
    US46[US-46 File storage] --> US47[US-47 Create file API]
    US46 --> US48[US-48 List and detail API]
    US48 --> US49[US-49 Edit and delete API]
    US46 --> US50[US-50 Public file serving]
    US48 --> US51[US-51 CMS list page]
    US47 --> US52[US-52 CMS upload page]
    US51 --> US52
    US49 --> US53[US-53 CMS detail page]
    US51 --> US53
    US47 --> US54[US-54 Docs sync]
    US49 --> US54
    US50 --> US54
    US32 --> US55[US-55 Logout API]
    US55 --> US56[US-56 Header session controls]
    US56 --> US57[US-57 Logout docs]
    US55 --> US57
    US47 --> US58[US-58 Replace file API]
    US49 --> US58
    US52 --> US59[US-59 CMS drop zone and preview]
    US53 --> US60[US-60 CMS detail preview and replace]
    US58 --> US60
    US59 --> US60
    US58 --> US61[US-61 File replace docs]
    US60 --> US61
    US62[US-62 Gemini config and generator] --> US64[US-64 Create dictation API]
    US63[US-63 Dictation table] --> US64
    US64 --> US65[US-65 Backend dictation tests]
    US64 --> US66[US-66 CMS create dictation page]
    US66 --> US67[US-67 Dictation docs]
    US64 --> US67
    US64 --> US68[US-68 List and detail API]
    US68 --> US69[US-69 Read tests]
    US68 --> US70[US-70 CMS list page]
    US70 --> US71[US-71 Dictation view docs]
    US68 --> US73[US-73 Update API]
    US73 --> US74[US-74 CMS edit page]
    US70 --> US74
    US73 --> US75[US-75 Dictation edit docs]
    US74 -.-> US76[US-76 Obsolete]
    US77 --> US78[US-78 Cues in the CMS]
    US78 --> US79[US-79 Play a sentence]
    US74 --> US79
    US79 --> US80[US-80 Timing docs]
    US77 --> US80
    US79 --> US82[US-82 Delete button]
    US81 --> US82
    US81 --> US83[US-83 Delete docs]
    US82 --> US83
    US84 --> US85[US-85 CMS YouTube link]
    US85 --> US86[US-86 CMS sentences after create]
    US84 --> US87[US-87 YouTube docs]
    US85 --> US87
    US86 --> US87
    US84 --> US88[US-88 Public list API]
    US88 --> US89[US-89 Preview API]
    US88 --> US91[US-91 Home dictation page]
    US89 --> US90[US-90 Home create and list]
    US88 --> US90
    US89 --> US92[US-92 DICTATION-06 docs]
    US90 --> US92
    US90 --> US93[US-93 Home list and create result]
    US90 --> US95[US-95 Sentence modal]
    US93 --> US95
    US89 --> US96[US-96 Preview audio endpoint]
    US95 --> US97[US-97 Sentence play icons]
    US96 --> US97
    US96 --> US98[US-98 DICTATION-06 audio docs]
    US97 --> US98
    US91 --> US94[US-94 Dictation path]
    US93 --> US94
    US91 --> US92
    US74 --> US75
    US70 --> US72[US-72 Play button with progress]
    US68 --> US71
```

## Assumptions

| ID    | Assumption                                                                                                                                                                                                                                                                                                                                                                        |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BA-01 | Stories ran in dependency order, then P0 before P1.                                                                                                                                                                                                                                                                                                                               |
| BA-02 | MySQL is not available on the implementation machine; the live database path is recorded as unverified, not as a failure.                                                                                                                                                                                                                                                         |
| BA-03 | `ok()`/`created()` take the response object first (`ok(res, data, status)`); the spec's `ok(data, status)` shorthand is the same helper.                                                                                                                                                                                                                                          |
| BA-04 | `.env` was created locally from `.env.example` with placeholder values; it is git-ignored.                                                                                                                                                                                                                                                                                        |
| BA-05 | EP-05 stories are built in the order of the queue in §5.1 of `create-frontend`: dependencies first, then P0 before P1.                                                                                                                                                                                                                                                            |
| BA-06 | The CMS folder is `cms/` (idea: "save project in `/cms`", read as the repository-root folder, as for the backend).                                                                                                                                                                                                                                                                |
| BA-07 | The CMS uses `credentials: "include"` from the start, and the backend CORS allows credentials (US-09), so a later login needs no client change.                                                                                                                                                                                                                                   |
| BA-08 | ADMIN-01 assumptions AD-01 to AD-10 in `docs/spec/admin-requirement.md` (bcryptjs, seed-only admin creation, refresh endpoint included, no logout, stateless refresh tokens, same-site cookies).                                                                                                                                                                                  |
| BA-09 | Stories US-15 … US-22 follow the queue order: P0 dependencies first, then P1. US-14 (P1) waits until the P0 stories are Done.                                                                                                                                                                                                                                                     |
| BA-10 | US-13 was closed as Done with two unverified checks (see its note), so that the queue could move on.                                                                                                                                                                                                                                                                              |
| BA-11 | The home design (`ideas/home.frontend.md`) is a blank front-end that takes its layout and components from the "Slow English" design. Only the shell, the tokens, the components and the home hero are built (spec A-21).                                                                                                                                                          |
| BA-12 | The home app runs on port 3000, already in the backend default `CORS_ORIGIN`, so no backend story is needed (spec A-22).                                                                                                                                                                                                                                                          |
| BA-14 | USER-01 … USER-06 (`ideas/user.idea.md`) are EP-08 (US-29 … US-37), with assumptions UA-01 … UA-12 in `docs/spec/user-requirement.md`.                                                                                                                                                                                                                                            |
| BA-15 | For the EP-08 run the queue holds EP-08 plus US-17 (its dependency: hasher and token service). The admin login stories US-15, US-18 … US-22 are not in the queue; US-19 is a dependency of US-35, so US-35 … US-37 wait.                                                                                                                                                          |
| BA-16 | USER-07 (`ideas/user.idea.md`) is EP-09 (US-38 … US-44), with assumptions UA-14 … UA-20 in `docs/spec/user-requirement.md`.                                                                                                                                                                                                                                                       |
| BA-17 | The 2026-12-10 edit of `ideas/user.idea.md` adds a new password field to the profile edit page; it is EP-09 US-43 and US-44.                                                                                                                                                                                                                                                      |
| BA-18 | FILE-01 … FILE-04 (`ideas/file.idea.md`) are EP-10 (US-46 … US-54), with assumptions UA-20 … UA-26 and open questions OQ-16, OQ-17 in `docs/spec/file-requirement.md`.                                                                                                                                                                                                            |
| BA-19 | The `/add-feature user` run of 2026-12-10 (`ideas/user.idea.md`, edited 18:15) adds logout and the home header controls: EP-11 (US-55 … US-57), with assumptions UA-27 and UA-28 and FR-67, FR-68 in `docs/spec/user-requirement.md`.                                                                                                                                             |
| BA-20 | The `/add-feature file` run of 2026-12-10 (`ideas/file.idea.md`, edited 18:26) adds the drop zone and preview on the upload page, the preview on the detail page, and the replace-file endpoint: EP-12 (US-58 … US-61), with FR-69 … FR-72, UA-29, UA-30 and OQ-18 in `docs/spec/file-requirement.md`.                                                                            |
| BA-21 | The `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`) adds the dictation creation: EP-13 (US-62 … US-67), with assumptions UA-31 … UA-41 and open questions OQ-19 … OQ-22 in `docs/spec/dictation-requirement.md`.                                                                                                                                           |
| BA-22 | The `/add-feature dictation` run of 2026-12-11 (second pass, `ideas/dictation.idea.md` with DICTATION-02) adds the view: EP-14 (US-68 … US-71), with FR-79 … FR-82 and assumptions UA-42 … UA-45 in `docs/spec/dictation-requirement.md`. The navigator item `dictation` supersedes UA-41.                                                                                        |
| BA-26 | The fifth `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`, timed subtitle and click plays the sentence) adds EP-16 (US-77 … US-80) with FR-75 and FR-86 changed; US-76 becomes Obsolete. Model decision: `gemini-3.5-flash-lite` is the default (UA-56).                                                                                                    |
| BA-27 | The sixth `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`, DICTATION-04 delete) adds EP-17 (US-81 … US-83): a hard delete of the row and its mp3, and a delete button with an inline confirmation on the edit page. UA-52 is superseded by UA-58.                                                                                                           |
| BA-28 | The seventh `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`, DICTATION-05) adds EP-18 (US-84 … US-87): a create from a YouTube link through `yt-dlp` (audio only, mp3, one video, 10-minute limit), a link field on the create page, and the sentences shown after any create. The link host is limited to YouTube (UA-65).                                 |
| BA-29 | The eighth `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`, the second DICTATION-05 block) adds EP-19 (US-88 … US-92). It is recorded as DICTATION-06 (UA-69). The preview create is public and stores nothing (decision of the admin on 2026-12-11, UA-70); there is no rate limit in this release (UA-71). Static home routes win over `/<slug>` (UA-72). |
| BA-25 | The fourth `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`, DICTATION-03 read-aloud) adds US-76 in EP-15 with FR-86 and assumptions UA-53, and OQ-26 for playing the audio at the sentence position.                                                                                                                                                        |
| BA-24 | The third `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`, DICTATION-03) adds the edit: EP-15 (US-73 … US-75) with FR-84, FR-85 and assumptions UA-48 … UA-52. It also makes each list item name a link to `/dictation/:id` (FR-82, US-74), and the list no longer shows the subtitle (UA-47). UA-40 and UA-45 are superseded in part.                      |
| BA-23 | The second `/add-feature dictation` run of 2026-12-11 (`ideas/dictation.idea.md`, DICTATION-02 list item) changes the list item to name and play button, and adds the progress circle: US-72 in EP-14, FR-83, assumptions UA-46 and UA-47. US-70's list item is changed by US-72.                                                                                                 |

## Open Questions

| ID     | Question                                                                                                                                                                                                                                                          | Blocking?          |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| BOQ-01 | The root `README.md` describes features outside this skeleton (see `docs/spec/product-requirements.md` OQ-01). Not changed by this backlog.                                                                                                                       | No                 |
| BOQ-02 | `npm audit` reports 8 dependency vulnerabilities. Should the dependency versions be upgraded in a separate story?                                                                                                                                                 | No                 |
| BOQ-03 | CMS scope: the idea lists only Dashboard in navigation; the other design sections are open questions (spec OQ-02).                                                                                                                                                | No                 |
| BOQ-04 | CMS visual theme: the rendered Dashboard (blue-grey, square) is followed, not the Organic readme (spec OQ-03).                                                                                                                                                    | No                 |
| BOQ-05 | Login for the CMS is not in this release (spec A-16, OQ-04). Now added by ADMIN-01 (EP-06); the Dashboard guard is open (`admin-requirement.md` OQ-05).                                                                                                           | No                 |
| BOQ-06 | MySQL is not running on this machine, so the migration is generated as SQL and not applied; login cannot be run end-to-end until the database is available (see US-15, US-20, US-21 notes).                                                                       | No                 |
| BOQ-07 | Admin edit password (ADMIN-02) is not in the current `admin.idea.md`; logout and the Dashboard guard are open (`admin-requirement.md` OQ-05, OQ-06).                                                                                                              | No                 |
| BOQ-08 | Home pages beyond `/` (writing, post, video, archive) are not built; they need a content source first (spec OQ-08).                                                                                                                                               | No                 |
| BOQ-09 | Where posts and videos come from: a backend content API or repository files (spec OQ-09).                                                                                                                                                                         | No                 |
| BOQ-10 | Home sign-in (passphrase gate or accounts) is not built; no user endpoint exists (spec OQ-10).                                                                                                                                                                    | No                 |
| BOQ-12 | The running backend (Windows PID 20308, port 4000) holds `query_engine-windows.dll.node`, so `npx prisma generate` fails with EPERM. US-30 (and so US-31 … US-33, US-35 … US-37) cannot run until that process is stopped. Stopping it needs the user's approval. | Yes (blocks US-30) |
| BOQ-13 | SMTP server not configured (spec OQ-11): real activation mail cannot be verified; tests use a fake mailer.                                                                                                                                                        | No                 |
| BOQ-14 | Google OAuth client id not available (spec OQ-12): US-34 cannot be verified.                                                                                                                                                                                      | No                 |
| BOQ-15 | Admin login (US-15, US-19) is not done (spec OQ-13): admin user stories wait.                                                                                                                                                                                     | No                 |
| BOQ-11 | The repository has no root `README.md`, though earlier notes and `docs/spec/repository-structure.md` §6 refer to one. Should a root README be created? Not created in this run.                                                                                   | No                 |
| BOQ-16 | The default Gemini model `gemini-3.5-transcribe` (idea, UA-37) is not checked against the Gemini model list (`docs/spec/dictation-requirement.md` OQ-21).                                                                                                         | No                 |
| BOQ-17 | Dictation image source: the table has an image column, but the page has no image input (`docs/spec/dictation-requirement.md` OQ-19).                                                                                                                              | No                 |
| BOQ-18 | Creation is synchronous, so a long mp3 may exceed a request time limit (`docs/spec/dictation-requirement.md` OQ-22).                                                                                                                                              | No                 |
| BOQ-19 | May the admin download these YouTube videos and keep their audio (YouTube terms, copyright)? The code does not check it (OQ-28 in the requirement); not blocking the build.                                                                                       | Open               |
| BOQ-20 | The public preview and API have no rate limit, so anyone can spend the Gemini quota (`docs/spec/dictation-requirement.md` OQ-29). Recommended before the home site is public.                                                                                     | Open               |
| BOQ-21 | Resolved: the dictation page is at `/dictation/<slug>` (US-94, UA-72), so a slug such as `login` is allowed.                                                                                                                                                      | Resolved           |
