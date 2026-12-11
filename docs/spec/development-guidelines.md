# Backend Project — Development Guidelines

> Source: ideas/main.idea.md, ideas/cms.frontend.md, ideas/home.frontend.md · Updated: 2026-12-10

## 1. Prerequisites

| Tool    | Version              | Check             |
| ------- | -------------------- | ----------------- |
| Node.js | 22 LTS               | `node -v`         |
| npm     | bundled with Node 22 | `npm -v`          |
| MySQL   | 8.0, local or remote | `mysql --version` |
| Git     | any recent           | `git --version`   |

## 2. Local setup (Backend API)

```bash
cd backend
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
```

Edit `backend/.env`:

```text
NODE_ENV=development
PORT=4000
DATABASE_URL=mysql://user:password@localhost:3306/backend_db
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=info
```

Create the database once in MySQL:

```sql
CREATE DATABASE backend_db;
```

Then install and prepare Prisma:

```bash
npm install
npm run db:generate           # prisma generate: builds the typed Prisma client
npm run db:migrate            # prisma migrate dev: applies migrations (none in the skeleton)
```

## 3. Run commands

| Task                       | Command                | Notes                                                        |
| -------------------------- | ---------------------- | ------------------------------------------------------------ |
| Development server (watch) | `npm run dev`          | `tsx watch src/server.ts`; restarts on change                |
| Build                      | `npm run build`        | `tsc -p tsconfig.build.json` → `dist/` (src only)            |
| Run built app              | `npm start`            | `node dist/server.js`; run `build` first                     |
| Type-check only            | `npm run typecheck`    | `tsc --noEmit -p tsconfig.json` (covers `src/` and `tests/`) |
| Lint                       | `npm run lint`         | `eslint .`                                                   |
| Format                     | `npm run format`       | `prettier --write .`                                         |
| Format check               | `npm run format:check` | `prettier --check .`; used in CI-style checks                |
| Tests                      | `npm test`             | `vitest run`                                                 |
| Tests (watch)              | `npm run test:watch`   | `vitest`                                                     |
| Generate Prisma client     | `npm run db:generate`  | Run after every schema change and migration                  |
| Apply migrations           | `npm run db:migrate`   | `prisma migrate dev`; creates DB tables when models exist    |
| Prisma Studio              | `npm run db:studio`    | Optional GUI for the database                                |

`package.json` scripts must be exactly these names so that all docs and the backlog can refer to them.

## 4. Environment handling

- Add a variable in **three places in the same change**: `src/config/env.ts` (zod schema), `backend/.env.example`, and `architecture.md` §5.
- Never read `process.env` outside `src/config/`.
- Never commit `.env`. Never put real credentials in `.env.example`.

## 5. TypeScript and code style

- `tsconfig.json`: `"strict": true`, `"noUncheckedIndexedAccess": true`, `"module": "NodeNext"`, `"noEmit": true`, `"include": ["src", "tests"]`. Used by typecheck, lint and editors.
- `tsconfig.build.json`: extends `tsconfig.json`, sets `"noEmit": false`, `"rootDir": "src"`, `"outDir": "dist"`, `"include": ["src"]`. Used only by `npm run build`.
- Use `import type` for type-only imports.
- Use `async/await`; never mix with `.then()` chains.
- No `any`. If unavoidable, use `unknown` and narrow, or add `// eslint-disable-next-line` with a reason.
- Prefer named exports. One class or one main export per file.
- Imports use relative paths within `src/` and include the `.js` extension required by `NodeNext` (for example `import { env } from "../config/env.js"`).
- ESLint: `typescript-eslint` recommended + strict type-checked rules; `no-console` is an error (use `logger`).
- Prettier: double quotes, semicolons, trailing commas `all`, print width 100, 2-space indent.

## 6. Layer rules

| Rule                                       | Check                                                                                                                                               |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Controllers hold no business logic         | Controller methods only read `req`, call one service method, and send a response.                                                                   |
| Services never touch the database directly | No `prisma` import in `src/services/`. Services call repository interfaces.                                                                         |
| Repositories are the only data access      | Only `src/repositories/*` and `src/database/*` import `@prisma/client`. `container.ts` and `server.ts` use only `getPrisma()`/`disconnectPrisma()`. |
| Routes only declare routes                 | No logic in `*.routes.ts`; only `router.get(path, controller.method)`.                                                                              |
| Dependencies flow inward                   | Routes → controllers → services → repositories. No layer imports a layer above it.                                                                  |
| Constructor injection                      | Classes receive dependencies in the constructor; no `new` of a repository/service inside another class.                                             |
| Errors are thrown, not returned            | Services throw `AppError`; controllers call `next(err)` in `catch`; only `error.middleware.ts` writes error responses.                              |
| Responses use helpers                      | Controllers return `ok(...)`/`created(...)` from `utils/api-response.ts`. Non-200 success envelopes (health `503`) use `ok(data, 503)`.             |

## 7. REST conventions

- Base path: `/api/v1`. The prefix is defined once in `src/routes/index.ts` as `API_PREFIX`.
- Sole exception: `GET /` (root info, FR-04) is mounted at the app root by `src/routes/root.routes.ts`; all other endpoints live under `/api/v1`.
- Resource paths are plural nouns, lowercase, kebab-case: `/api/v1/users`, `/api/v1/user-profiles`.
- Standard methods: `GET` read (no body changes), `POST` create, `PUT` replace, `PATCH` partial update, `DELETE` remove.
- Status codes:

| Code | Use                                                                                                                           |
| ---- | ----------------------------------------------------------------------------------------------------------------------------- |
| 200  | Successful read or update                                                                                                     |
| 201  | Created (use `created()` with `Location` header when applicable)                                                              |
| 204  | Success with no body (not used in the skeleton)                                                                               |
| 400  | Invalid input or malformed JSON                                                                                               |
| 401  | Not authenticated (future)                                                                                                    |
| 403  | Authenticated but not allowed (future)                                                                                        |
| 404  | Resource or route not found                                                                                                   |
| 409  | Conflict (e.g. duplicate unique value, future)                                                                                |
| 500  | Unexpected error                                                                                                              |
| 503  | Dependency unavailable. Health check uses the success envelope with `status: "error"` (exception, see functional-design §3.2) |

- Response bodies follow `functional-design.md` §4.
- Query parameters use `camelCase`.

## 8. Testing guidance

- Framework: Vitest. HTTP tests use `supertest` against `createApp(...)`, not a running port.
- Unit tests: services with fake repositories (`tests/helpers/fake-health-repository.ts`). No database.
- HTTP tests: route + controller + error middleware with a fake `HealthService` or a fake repository.
- A test must not require MySQL. The one manual database check is the running health endpoint.
- Test names describe behavior: `returns 503 when the database is down`.
- Minimum for the skeleton: health success, health database-down, root info, 404, malformed JSON, AppError mapping, unexpected error mapping.

## 9. Git workflow

- Branches: `main` is protected; work in `feature/<short-name>` or `chore/<short-name>`.
- Commit messages: Conventional Commits, for example `feat(backend): add health check endpoint`, `chore(backend): configure eslint`.
- One story (`US-xx`) per branch when practical; reference the story ID in the commit body.
- Never commit `.env`, `node_modules/`, `dist/`, or any real credential.
- Pull requests: title follows the commit style; description lists the story IDs and the acceptance criteria checked.

## 10. Review checklist

Before requesting review, confirm:

- [ ] `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` pass in `backend/`.
- [ ] No file outside `src/config/` reads `process.env`.
- [ ] No new `any`; no `console.log`.
- [ ] Layer rules (§6) hold for all new files.
- [ ] New env variables are in `env.ts`, `.env.example` and `architecture.md` §5.
- [ ] New endpoints are in `functional-design.md` §3 and use `/api/v1`.
- [ ] Errors use `AppError` and the error envelope.
- [ ] Tests added for new behavior and error paths.
- [ ] No secrets in the diff.
- [ ] Backlog story and tasks are ticked in `docs/backlog/backlog.md`.

## 11. CMS front-end (`cms/`)

### 11.1 Local setup

```bash
cd cms
cp .env.example .env.local    # Windows PowerShell: Copy-Item .env.example .env.local
npm install
```

Edit `cms/.env.local`:

```text
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 11.2 Run commands

| Task               | Command                | Notes                                       |
| ------------------ | ---------------------- | ------------------------------------------- |
| Development server | `npm run dev`          | `next dev -p 3001`; http://localhost:3001   |
| Build              | `npm run build`        | `next build`; type-checks and lints the app |
| Run built app      | `npm start`            | `next start -p 3001`; run `build` first     |
| Lint               | `npm run lint`         | `eslint .`                                  |
| Type-check only    | `npm run typecheck`    | `tsc --noEmit`                              |
| Format             | `npm run format`       | `prettier --write .`                        |
| Format check       | `npm run format:check` | `prettier --check .`                        |
| Tests              | `npm test`             | `vitest run`                                |

### 11.3 Running with the backend

1. Start the backend: `cd backend && npm run dev` (port 4000).
2. Make sure the backend `CORS_ORIGIN` contains `http://localhost:3001` (`backend/.env`).
3. Start the CMS: `cd cms && npm run dev` (port 3001).
4. Open http://localhost:3001. The Dashboard status card shows "Connected" when MySQL is reachable.

### 11.4 Conventions

- Pages and layouts are Server Components by default. Add `"use client"` only where state or effects are needed (sidebar collapse, backend status card).
- Calls to the backend go through `src/lib/api/` only. Components never call `fetch`. Pages never call `fetch` directly.
- Errors: catch `ApiError` and show its message or a mapped state (FR-14). Never render a raw body, stack trace or `error.details` object.
- Styling: Tailwind utility classes that reference design tokens (for example `bg-accent`, `text-text`). No hex colors or font names in components (FR-17).
- Reading `process.env` happens only in `src/lib/config/env.ts`.
- TypeScript strict; no `any`. Imports use the `@/` alias for `src/`.
- Accessibility: every control has a visible focus ring (`:focus-visible`) and an accessible name (NFR-06).

### 11.5 Review checklist (CMS)

- [ ] `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build` pass in `cms/`.
- [ ] No `fetch` outside `src/lib/api/`; no `process.env` outside `src/lib/config/`.
- [ ] No hex color or font name outside `src/app/globals.css`.
- [ ] New env variables are in `.env.example`, `src/lib/config/env.ts` and `architecture.md` §11.

## 12. Home front-end (`home/`)

### 12.1 Local setup

```bash
cd home
cp .env.example .env.local    # Windows PowerShell: Copy-Item .env.example .env.local
npm install
```

Edit `home/.env.local`:

```text
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 12.2 Run commands

| Task               | Command                | Notes                                       |
| ------------------ | ---------------------- | ------------------------------------------- |
| Development server | `npm run dev`          | `next dev -p 3000`; http://localhost:3000   |
| Build              | `npm run build`        | `next build`; type-checks and lints the app |
| Run built app      | `npm start`            | `next start -p 3000`; run `build` first     |
| Lint               | `npm run lint`         | `eslint .`                                  |
| Type-check only    | `npm run typecheck`    | `tsc --noEmit`                              |
| Format             | `npm run format`       | `prettier --write .`                        |
| Format check       | `npm run format:check` | `prettier --check .`                        |
| Tests              | `npm test`             | `vitest run`                                |

### 12.3 Running with the backend

The home site makes no backend call in this release (A-29), so it runs without the backend. To check the API client, start the backend (`cd backend && npm run dev`, port 4000); the origin `http://localhost:3000` is in the default `CORS_ORIGIN`.

### 12.4 Conventions

- Pages and layouts are Server Components by default. Only `components/layout/theme-toggle.tsx` is a client component (`"use client"`).
- Calls to the backend go through `src/lib/api/` only. Components and pages never call `fetch`.
- Errors: catch `ApiError` and show its message or a mapped state. Never render a raw body or a stack trace.
- Styling: Tailwind utility classes that reference design tokens (for example `bg-card`, `text-body`, `bg-accent`). No hex colours in components, and font families only in `globals.css` and the font loader in `layout.tsx` (FR-33).
- Theme: the `data-theme` attribute on `<html>` selects the dark token set in `globals.css`. Components never read the theme.
- Reading `process.env` happens only in `src/lib/config/env.ts`.
- TypeScript strict; no `any`. Imports use the `@/` alias for `src/`.
- Accessibility: every control has a visible focus ring (`:focus-visible`) and an accessible name (NFR-09).

### 12.5 Review checklist (home)

- [ ] `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build` pass in `home/`.
- [ ] No `fetch` outside `src/lib/api/`; no `process.env` outside `src/lib/config/`.
- [ ] No hex colour or font name outside `src/app/globals.css`.
- [ ] New env variables are in `.env.example`, `src/lib/config/env.ts` and `architecture.md` §12.
