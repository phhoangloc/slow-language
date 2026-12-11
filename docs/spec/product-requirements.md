# Backend Project — Product Requirements (PRD)

> Source: ideas/main.idea.md, ideas/cms.frontend.md, ideas/home.frontend.md · Updated: 2026-12-11

## 1. Overview and goals

A blank REST API backend built with **Node.js, Express, TypeScript, MySQL (through Prisma)**. It is the foundation that future features will be added to.

This spec covers **only the skeleton**: the server starts, reads its configuration from `.env`, connects to MySQL, exposes a health check, and provides the layered structure, SOLID-based design and REST conventions that later features will follow. No business features are defined.

Goals:

| ID  | Goal                                                                                                            |
| --- | --------------------------------------------------------------------------------------------------------------- |
| G1  | A developer can clone, configure `.env`, and run the API end-to-end (config → database → HTTP → JSON response). |
| G2  | Every endpoint follows the layered flow `route → controller → service → repository`.                            |
| G3  | All endpoints are RESTful, versioned under `/api/v1`, and share one response format.                            |
| G4  | The codebase starts with a quality baseline: TypeScript strict mode, lint, format and tests.                    |

## Feature specs

| Feature                                          | Requirement file                     | Status                           |
| ------------------------------------------------ | ------------------------------------ | -------------------------------- |
| Admin login (ADMIN-01)                           | `docs/spec/admin-requirement.md`     | Partly built (see backlog EP-06) |
| User accounts (USER-01 … USER-07)                | `docs/spec/user-requirement.md`      | Built (backlog EP-08 and EP-09)  |
| File management (FILE-01 … FILE-04)              | `docs/spec/file-requirement.md`      | Built (backlog EP-10)            |
| Dictation creation (DICTATION-01)                | `docs/spec/dictation-requirement.md` | Built (backlog EP-13)            |
| Dictation view (DICTATION-02)                    | `docs/spec/dictation-requirement.md` | Built (backlog EP-14)            |
| Dictation edit (DICTATION-03)                    | `docs/spec/dictation-requirement.md` | Built (backlog EP-15)            |
| Dictation delete (DICTATION-04)                  | `docs/spec/dictation-requirement.md` | Built (backlog EP-17)            |
| Blog creation (BLOG-01)                         | `docs/spec/blog-requirement.md`      | Built (backlog EP-21)            |
| Blog view, edit and delete (BLOG-02 to BLOG-04) | `docs/spec/blog-requirement.md`      | Built (backlog EP-22)            |
| Dictation from YouTube (DICTATION-05)            | `docs/spec/dictation-requirement.md` | Built (backlog EP-18)            |
| Public dictation on the home site (DICTATION-06) | `docs/spec/dictation-requirement.md` | Built (backlog EP-19)            |

## 2. Scope

| In scope                                      | Out of scope                                                     |
| --------------------------------------------- | ---------------------------------------------------------------- |
| Express server, configuration from `.env`     | Business features (users, products, orders, CRUD resources)      |
| Prisma connection to MySQL via `DATABASE_URL` | Authentication and authorization                                 |
| Health check and root info endpoint           | Front-end applications other than the CMS and the home front-end |
| Standard success/error response format        | File upload, search, admin panel                                 |
| Layered folder structure and DI wiring        | Docker, CI/CD, deployment, caching, message queues               |
| TypeScript, ESLint, Prettier, Vitest setup    | Database tables beyond what the health check needs (none)        |

## 3. Users and sub-applications

| Sub-application     | Folder     | Default port         | Purpose                                                                          |
| ------------------- | ---------- | -------------------- | -------------------------------------------------------------------------------- |
| Backend API         | `backend/` | `4000` (from `PORT`) | RESTful JSON API backed by MySQL                                                 |
| CMS (admin web app) | `cms/`     | `3001`               | Next.js admin app; shows the Dashboard and the backend status                    |
| Home front-end      | `home/`    | `3000`               | Next.js public home page of the slow English site; shows the layout and the hero |

| Actor         | Role                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------- |
| Developer     | Installs, configures, runs, tests and extends the backend.                                  |
| API client    | Any HTTP client (browser app, mobile app, `curl`, Postman) that calls the public endpoints. |
| Administrator | Uses the CMS in a browser. No login in this release (see A-16).                             |
| Visitor       | Opens the home page in a browser. No login.                                                 |

## 4. Functional requirements

### FR-01 Environment configuration

The application reads all environment-specific values from `.env` (`NODE_ENV`, `PORT`, `DATABASE_URL`, `CORS_ORIGIN`, `LOG_LEVEL`). Values are validated at startup; invalid or missing required values stop the process with a readable message.

Acceptance criteria:

- [ ] With a valid `.env`, the server starts and logs the port it listens on.
- [ ] If `DATABASE_URL` is missing, the process exits with code 1 and names the missing variable.
- [ ] If `PORT` is not a number between 1 and 65535, the process exits with code 1.
- [ ] `.env.example` lists every variable defined in `architecture.md`.

### FR-02 Database connection

The backend connects to MySQL through Prisma using `DATABASE_URL`. One shared Prisma client is used for the whole process.

Acceptance criteria:

- [ ] With MySQL running and `DATABASE_URL` valid, `SELECT 1` through Prisma succeeds.
- [ ] Only one Prisma client instance is created per process.
- [ ] The Prisma client is disconnected when the process receives `SIGINT` or `SIGTERM`.

### FR-03 Health check

`GET /api/v1/health` reports that the API is running and whether the database is reachable.

Acceptance criteria:

- [ ] With the database up, the response is `200` with `data.status = "ok"` and `data.database = "up"`.
- [ ] With the database down, the response is `503` with `data.status = "error"` and `data.database = "down"`.
- [ ] The response includes `data.uptimeSeconds` (number).

### FR-04 Root information endpoint

`GET /` returns basic information about the API.

Acceptance criteria:

- [ ] Response is `200` with `data.name = "backend"`, `data.version` (from `package.json`) and `data.apiBase = "/api/v1"`.

### FR-05 Unknown routes

Any request that matches no route returns a `404` error in the standard error format.

Acceptance criteria:

- [ ] `GET /does-not-exist` returns `404` with `error.code = "NOT_FOUND"`.
- [ ] The response body is JSON, not HTML.

### FR-06 Standard response format

Every JSON response uses one of two envelopes (defined in `functional-design.md`): a success envelope or an error envelope.

Acceptance criteria:

- [ ] Every success response has `success: true` and a `data` field.
- [ ] Every error response has `success: false` and an `error` object with `code`, `message`.
- [ ] Health responses (FR-03) always use the success envelope, including the `503` state; this is a deliberate exception (see `functional-design.md` §3.2).

### FR-07 Centralized error handling

Errors thrown in any layer are converted to the error envelope by one middleware. Internal details of unexpected errors are not sent to the client in production.

Acceptance criteria:

- [ ] A thrown `AppError` with status `400` produces a `400` response with its `code` and `message`.
- [ ] An unexpected `Error` produces `500` with `error.code = "INTERNAL_ERROR"`; with `NODE_ENV=production` the message is generic.
- [ ] Malformed JSON bodies produce `400` with `error.code = "BAD_REQUEST"`.

### FR-08 Layered architecture

Every endpoint flows through `route → controller → service → repository`. Controllers hold no business logic; services hold business logic and never import Prisma; repositories are the only layer that touches the database.

Acceptance criteria:

- [ ] `health.controller.ts` does not import `@prisma/client` or the Prisma client module.
- [ ] `health.service.ts` does not import `@prisma/client` or the Prisma client module.
- [ ] Only files under `src/repositories/` and `src/database/` import `@prisma/client`.
- [ ] `src/container.ts` and `src/server.ts` use only `getPrisma()` and `disconnectPrisma()` from `src/database/prisma.ts`.

### FR-09 Dependency injection

Services and repositories receive their dependencies through constructors. All wiring happens in one composition root (`src/container.ts`).

Acceptance criteria:

- [ ] `HealthService` receives a `HealthRepository` interface through its constructor (no `new` inside the service).
- [ ] Tests can construct `HealthService` with a fake repository without a database.

### FR-10 RESTful versioned API

Resource endpoints live under `/api/v1`, use nouns for resource paths, and use HTTP methods and status codes correctly.

Acceptance criteria:

- [ ] Health endpoint is reachable only at `/api/v1/health`.
- [ ] Route definitions use the `/api/v1` prefix from one constant.

### FR-11 Developer commands

The project provides npm scripts for development, build, run, quality checks and database tasks.

Acceptance criteria:

- [ ] The scripts `dev`, `build`, `start`, `typecheck`, `lint`, `format`, `format:check`, `test`, `test:watch`, `db:generate`, `db:migrate`, `db:studio` exist in `backend/package.json` (names as in `development-guidelines.md` §3).
- [ ] `npm run build`, `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` succeed on a clean checkout (after `npm install` and `.env` setup).

### FR-12 CMS application shell

The CMS (`cms/`) has a shared layout: a sidebar with navigation and a header with the page title. The only navigation item is **Dashboard**. The sidebar can collapse to icons and expand again.

Acceptance criteria:

- [ ] The sidebar lists the "Dashboard" item linking to `/`, with `aria-current="page"` when it is the current page. The "user" item is added by FR-46 (`user-requirement.md`), the only other navigation item.
- [ ] The collapse toggle switches the sidebar between expanded (labels visible) and collapsed (icons only; each link keeps an accessible name).
- [ ] The shell (sidebar and header) is rendered on every CMS page.

### FR-13 Dashboard page

The Dashboard page at `/` is the CMS home page.

Acceptance criteria:

- [ ] `GET /` on the CMS returns `200` and the page contains the heading "Dashboard".
- [ ] The page renders when the backend is not running; the status card shows its error state (FR-14).

### FR-14 Backend status on the Dashboard

A status card calls `GET /api/v1/health` on the backend and shows the result.

Acceptance criteria:

- [ ] While the request is pending, the card shows "Checking…".
- [ ] A `200` response with `database: "up"` shows "Connected".
- [ ] A `503` response with `database: "down"` shows "Database unavailable".
- [ ] A failed request (backend not running, or blocked by CORS) shows "Backend unreachable".

### FR-15 Backend connection configuration

The CMS reads the backend base URL from `NEXT_PUBLIC_API_URL` in `cms/.env.local`. The backend `CORS_ORIGIN` includes the CMS origin `http://localhost:3001`, and the backend allows credentials from it.

Acceptance criteria:

- [ ] `cms/.env.example` lists `NEXT_PUBLIC_API_URL=http://localhost:4000`.
- [ ] If `NEXT_PUBLIC_API_URL` is unset, the status card shows "Backend URL is not configured" and no request is sent.
- [ ] A request to `GET /api/v1/health` with `Origin: http://localhost:3001` receives `Access-Control-Allow-Origin: http://localhost:3001` and `Access-Control-Allow-Credentials: true`.

### FR-16 API client

All CMS calls to the backend go through one client module. It sends `credentials: "include"`, parses the standard envelopes (`functional-design.md` §4) and throws a typed `ApiError` on failure.

Acceptance criteria:

- [ ] A `2xx` response with a success envelope returns `data`.
- [ ] A non-2xx response with an error envelope throws `ApiError` with `status`, `code` and `message` from `error`.
- [ ] A response whose body is a success envelope is returned as data whatever the HTTP status; the health `503` relies on this.
- [ ] A network failure throws `ApiError` with `code = "NETWORK_ERROR"`.

### FR-17 Design system and layout

The CMS follows the Claude Design project linked in the idea (`Admin Dashboard Organic`, see A-14) for colors, font, shapes and layout. Colors, fonts and radii are design tokens defined once in `cms/src/app/globals.css`. Shared components are `Button`, `Card` and `Badge` in `cms/src/components/ui/`.

Acceptance criteria:

- [ ] No hex color and no font name appears outside `globals.css`.
- [ ] The primary button text is the accent token `#103070`. Buttons sit on transparent backgrounds, as in the rendered design (A-14).
- [ ] Text uses Noto Sans; headings use the same family at weight 700.
- [ ] The status card and the navigation use the shared `Card`, `Badge` and `Button` components.

### FR-18 Dashboard states

Each data area on the Dashboard has loading, empty and error states.

Acceptance criteria:

- [ ] The status card (FR-14) has loading, success and error states.
- [ ] The content area shows a "No data yet" empty panel, because no backend endpoint provides dashboard metrics yet (A-17).

### FR-27 Home project and configuration

The home front-end lives in `home/` (Next.js App Router, TypeScript, Tailwind CSS) and runs on port `3000`. It reads the backend base URL from `NEXT_PUBLIC_API_URL` in `home/.env.local`.

Acceptance criteria:

- [ ] `home/.env.example` lists `NEXT_PUBLIC_API_URL=http://localhost:4000`; `home/.env.local` is git-ignored.
- [ ] `npm run dev` in `home/` serves http://localhost:3000; `npm run start` serves the built app on the same port.
- [ ] Only `NEXT_PUBLIC_API_URL` is read, and only in `home/src/lib/config/env.ts`.
- [ ] The backend `CORS_ORIGIN` lists `http://localhost:3000` (`backend/.env`), so the home origin is allowed.

### FR-28 Site header

The header shows the wordmark "slow english." as a link to `/`, with the full stop in the accent colour, and the theme toggle (FR-29). The design's navigation items (writing, video, archive, sign in) are not built (A-24).

Acceptance criteria:

- [ ] The header link reads "slow english." and points to `/`.
- [ ] The header is rendered on every page through the root layout.

### FR-29 Light and dark theme

A theme toggle switches the page between the light theme (honeydew paper, navy ink) and the dark theme (deep navy background, honeydew text), using the design tokens. The choice is not stored between visits (A-26).

Acceptance criteria:

- [ ] The toggle has the accessible name "Toggle theme".
- [ ] Clicking it sets `data-theme="dark"` on `<html>`; clicking again sets `data-theme="light"`.
- [ ] The toggle shows a moon icon in light mode and a sun icon in dark mode.
- [ ] No theme preference is written to `localStorage` or cookies.

### FR-30 Site footer

The footer shows "slow english. — written and filmed at home" and "2026" in the monospace style.

Acceptance criteria:

- [ ] The footer is rendered on every page through the root layout and contains both texts.

### FR-31 Home hero

The home page at `/` shows a kicker "one post · one video · every week", the heading "Learn English slowly, and keep it for good." and the intro paragraph from the design.

Acceptance criteria:

- [ ] `GET /` on the home app returns `200` and the page contains the `h1` "Learn English slowly, and keep it for good.".
- [ ] The page keeps its text and does not scroll horizontally at 360px width (NFR-09).

### FR-32 Home content area

Below the hero, the home page has a content area for posts and videos. No backend endpoint provides posts or videos yet (A-25), so the area shows the empty state "Nothing at this level yet. Maybe next week.".

Acceptance criteria:

- [ ] `GET /` contains "Nothing at this level yet. Maybe next week.".
- [ ] The home page sends no request to any content endpoint; it makes no backend call at all in this release.

### FR-33 Design tokens and shared components

The home app follows the Claude Design project "Slow English" (A-23): its palette, type, spacing, radii and effects are defined once as tokens in `home/src/app/globals.css`. Shared components are `Button` (primary, secondary, ghost, link), `Card`, `Badge` and `Wordmark` in `home/src/components/ui/`.

Acceptance criteria:

- [ ] No hex colour appears outside `globals.css`. Font families are named only in `globals.css` and in the font loader in `layout.tsx`.
- [ ] Newsreader (display and body), Geist (UI) and JetBrains Mono (meta text) load through `next/font/google` (A-28).
- [ ] The header, the hero and the empty state use the shared components where the design has a button, a card, a badge or the wordmark.

### FR-34 Backend API client

All home-app calls to the backend go through one client module (`home/src/lib/api/`). It sends `credentials: "include"`, parses the standard envelopes (`functional-design.md` §4) and throws a typed `ApiError` on failure, the same contract as FR-16. In this release the client exposes `getHealth()` and no page calls it (A-29).

Acceptance criteria:

- [ ] A `2xx` response with a success envelope returns `data`.
- [ ] A non-2xx response with an error envelope throws `ApiError` with `status`, `code` and `message`.
- [ ] A network failure throws `ApiError` with `code = "NETWORK_ERROR"`.

## 5. Non-functional requirements

### NFR-01 Security

- HTTP security headers are set with `helmet`.
- CORS allows only the origins listed in `CORS_ORIGIN` (comma-separated).
- JSON request bodies are limited to `100kb`.
- Secrets and real connection strings live only in `.env`, which is git-ignored. No secret is hard-coded.
- Stack traces are never returned to clients.

### NFR-02 Configuration

- Every environment-specific value comes from `.env`; none is hard-coded.
- `.env.example` contains placeholder values only and is committed.

### NFR-03 Code quality

- TypeScript `strict` mode is on; `any` is not used without a comment explaining why.
- ESLint and Prettier run clean (`npm run lint`, `npm run format:check`).
- Tests cover the health endpoint (success and database-down), the root endpoint, the error middleware (AppError, unexpected error, 404) and malformed JSON bodies.

### NFR-04 Scalability

- The process is stateless: no in-memory sessions or local files are required.
- Database access uses Prisma's connection pool.
- The API can run as several identical processes behind a load balancer.

### NFR-05 Observability

- Every HTTP request is logged with method, path, status code and duration.
- The log level is set by `LOG_LEVEL` (default `info`).

### NFR-06 Accessibility and responsiveness (CMS)

- Keyboard focus is visible: `:focus-visible` shows a 2px accent outline.
- Every interactive element is reachable with Tab and has an accessible name.
- Body text meets WCAG AA contrast (4.5:1) on the page background.
- Below 768px the sidebar starts collapsed; the layout works at 360px width without horizontal scrolling.

### NFR-07 CMS configuration and secrets

- `cms/.env.local` is git-ignored; `cms/.env.example` is committed with placeholders only.
- Only `NEXT_PUBLIC_API_URL` is exposed to the browser. No secret uses the `NEXT_PUBLIC_` prefix.
- No token is stored in `localStorage` or `sessionStorage`. When login arrives, tokens live in httpOnly cookies.

### NFR-09 Accessibility and responsiveness (home)

- Keyboard focus is visible: `:focus-visible` shows a 2px outline in the `--border-focus` token.
- Every interactive element is reachable with Tab and has an accessible name.
- Body text meets WCAG AA contrast (4.5:1) in both the light and the dark theme.
- The layout works at 360px width without horizontal scrolling.
- Motion is limited to colour transitions of 320 ms or less.

## 6. Assumptions

| ID   | Assumption                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A-01 | The idea gives no port; the API listens on `4000` by default (`PORT`).                                                                                                                                                                                                                                                                                                                                                                                  |
| A-02 | Runtime is Node.js 22 LTS; MySQL 8.0 is the database.                                                                                                                                                                                                                                                                                                                                                                                                   |
| A-03 | Express 5 is used (current major).                                                                                                                                                                                                                                                                                                                                                                                                                      |
| A-04 | The Prisma schema has no models in the skeleton; the health check runs `SELECT 1` through `prisma.$queryRaw`.                                                                                                                                                                                                                                                                                                                                           |
| A-05 | The idea's "save project in `/backend`" is read as `backend/` under the repository root (`english/backend/`), not a filesystem root path. Spec and backlog live in the repository-root `docs/`.                                                                                                                                                                                                                                                         |
| A-06 | No authentication is included; all endpoints are public.                                                                                                                                                                                                                                                                                                                                                                                                |
| A-07 | Request logging uses `morgan`; application logs use a small logger wrapper, not a logging framework.                                                                                                                                                                                                                                                                                                                                                    |
| A-08 | Configuration is validated with `zod`.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| A-09 | Standard backend defaults are accepted as skeleton extras, not business scope: `NFR-04` scalability wording, the Git workflow in `development-guidelines.md` §9, and process-level `unhandledRejection`/`uncaughtException` logging in `architecture.md` §6.                                                                                                                                                                                            |
| A-10 | Also accepted as skeleton defaults, not listed in the idea: graceful shutdown (`architecture.md` §9), `helmet`, `cors` and the 100kb body limit (NFR-01), ESLint, Prettier, Vitest and supertest (NFR-03), `/api/v1` versioning (FR-10), the root endpoint `GET /` (FR-04), env variables `NODE_ENV`, `CORS_ORIGIN`, `LOG_LEVEL`, and the `tsconfig.build.json` and `backend/README.md` files. The idea names only the MySQL connection through `.env`. |
| A-11 | `backend/package.json` sets `"type": "module"` (ES modules), required by `NodeNext` and `.js` import extensions.                                                                                                                                                                                                                                                                                                                                        |
| A-12 | The Dashboard is served at `/`. The idea names "Dashboard" as the only navigation item and gives no path.                                                                                                                                                                                                                                                                                                                                               |
| A-13 | CMS stack: Next.js (App Router) with TypeScript, Tailwind CSS v4, ESLint, and `lucide-react` icons (the design guide names Lucide).                                                                                                                                                                                                                                                                                                                     |
| A-14 | Visual reference: the design project's Dashboard page renders a blue-grey palette (`#DFE3EC` ground, `#103070` accent), Noto Sans, and square corners. That overrides the warm, rounded Organic readme. The implementation follows the rendered Dashboard. See OQ-03.                                                                                                                                                                                   |
| A-15 | The CMS runs on port `3001` (matches the root README). The port is set in the `dev` and `start` scripts, not in an env variable.                                                                                                                                                                                                                                                                                                                        |
| A-16 | No login in this release. The idea does not ask for one; the admin login is ADMIN-01 in `ideas/admin.idea.md`.                                                                                                                                                                                                                                                                                                                                          |
| A-17 | The Dashboard shows no business metrics. No backend endpoint returns sales or orders, and the idea does not define them. The content area is an empty state.                                                                                                                                                                                                                                                                                            |
| A-18 | Design elements outside the idea are not built: search bar, notification bell, user menu, export and create buttons, dialogs, and the Orders, Products, Customers, Reports and Settings sections.                                                                                                                                                                                                                                                       |
| A-19 | UI labels are in English, following the language of the idea.                                                                                                                                                                                                                                                                                                                                                                                           |
| A-20 | The backend env variable is `CORS_ORIGIN` (singular, as in `architecture.md` §5). The CMS origin `http://localhost:3001` is added to it.                                                                                                                                                                                                                                                                                                                |
| A-21 | The home idea asks for "a blank frontend project" that takes its layout and components from the design. The home app builds the shell (header, footer, theme toggle), the design tokens, the shared components and the home hero. It does not build the design's other pages.                                                                                                                                                                           |
| A-22 | The home app runs on port `3000`. That origin is already in the backend default `CORS_ORIGIN` (`backend/.env`), so no backend change is needed.                                                                                                                                                                                                                                                                                                         |
| A-23 | The design project is "Slow English" (`Tiếng Anh Chậm học tập`) and uses the design system `locpham-design-system`. Its readme describes a passphrase-gated blog. The passphrase gate is not built, because the idea asks for a blank front-end. The rendered palette, Newsreader/Geist/JetBrains Mono type and hairline layout are followed.                                                                                                           |
| A-24 | The header navigation (writing, video, archive) and the sign-in/sign-out area are not built. They need pages or user endpoints that do not exist (OQ-08, OQ-10).                                                                                                                                                                                                                                                                                        |
| A-25 | No backend endpoint returns posts or videos. The home content area is an empty state (FR-32).                                                                                                                                                                                                                                                                                                                                                           |
| A-26 | The theme choice is not persisted between visits (FR-29).                                                                                                                                                                                                                                                                                                                                                                                               |
| A-27 | Icons come from `lucide-react` (same as the CMS, A-13). The home app uses only the sun and moon icons.                                                                                                                                                                                                                                                                                                                                                  |
| A-28 | Fonts load through `next/font/google`, not through the design's `fonts.css` links.                                                                                                                                                                                                                                                                                                                                                                      |
| A-29 | The API client (FR-34) and `getHealth()` exist and are tested, but no home page calls them in this release. The design has no status area on the home page.                                                                                                                                                                                                                                                                                             |

## 7. Constraints

- The idea mandates: Node.js, Express, TypeScript, MySQL, Prisma, `.env` for the database connection, folder structure `route → controller → service → repository`, SOLID, design patterns, RESTful API.
- Project folder is `backend/` (idea: "save project in `/backend`").

## 8. Open Questions

| ID    | Question                                                                                                                                                                                                                                                                         | Blocking? |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| OQ-01 | The repository-root `README.md` already describes features not in `main.idea.md` (CMS app, admin users, JWT auth, file uploads). This run does not implement them and does not change the README. Should the README be trimmed to the skeleton, or kept for the future features? | No        |
| OQ-02 | The design project has Orders, Products, Customers, Reports and Settings sections, but the idea lists only Dashboard. Should these be added later, each with its backend endpoints?                                                                                              | No        |
| OQ-03 | Which look is the target: the Organic readme (warm, rounded) or the Dashboard as rendered (blue-grey, square corners)? This run follows the rendered Dashboard (A-14).                                                                                                           | No        |
| OQ-04 | Should the Dashboard sit behind the admin login (ADMIN-01) once it exists?                                                                                                                                                                                                       | No        |
| OQ-08 | Which of the design's other pages should be built later: writing list, post with a self-check quiz, video with a transcript, archive? Each needs a content endpoint first.                                                                                                       | No        |
| OQ-09 | Where do posts and videos come from: a backend content API (not in the backend today) or files in the repository?                                                                                                                                                                | No        |
| OQ-10 | Does the home site need sign-in (a passphrase gate, or user accounts with "remember me" and a level)? The design shows both, but no user endpoint exists.                                                                                                                        | No        |
