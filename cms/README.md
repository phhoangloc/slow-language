# CMS

The admin CMS of the "slow english" project: a Next.js (App Router) app on port **3001**. It shows the backend status on the Dashboard and has the admin sign-in page at `/login`.

Specs: `docs/spec/admin-requirement.md` (admin login), `docs/spec/functional-design.md` §8 (CMS screens), `docs/spec/development-guidelines.md` §11 (conventions).

## Requirements

- Node.js 22 or later
- The backend running on port 4000 (see `backend/README.md`) for the Dashboard status and for sign-in

## Setup

```bash
cd cms
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
```

`.env.local` holds `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`). Only `NEXT_PUBLIC_` values reach the browser, so never put a secret there.

## Run

```bash
npm run dev        # http://localhost:3001
```

Sign in at `http://localhost:3001/login` with an admin created by the backend seed (`npm run db:seed` in `backend/`, with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set in `backend/.env`).

## Scripts

| Command                                   | What it does                             |
| ----------------------------------------- | ---------------------------------------- |
| `npm run dev`                             | Development server on port 3001          |
| `npm run build`                           | Production build (type-checks too)       |
| `npm run start`                           | Serves the production build on port 3001 |
| `npm run lint`                            | ESLint (strict type-aware rules)         |
| `npm run typecheck`                       | `tsc --noEmit`                           |
| `npm run format` / `npm run format:check` | Prettier                                 |
| `npm test`                                | Vitest unit tests                        |

## Pages

| Route    | Purpose                                                                            |
| -------- | ---------------------------------------------------------------------------------- |
| `/`      | Dashboard: backend status card (health check) and the "No data yet" panel          |
| `/login` | Sign-in form (email and password). No sidebar or header. On success it goes to `/` |

## Layout

- `src/app/` pages and the root layout (`layout.tsx` renders `AppShell`, which hides the sidebar and header on `/login`).
- `src/components/` UI pieces: `layout/`, `ui/`, `dashboard/`, `auth/`.
- `src/lib/api/` the only place that calls the backend (`apiRequest()` sends `credentials: "include"`).
- `src/lib/auth/sign-in.ts` maps login outcomes to the form messages. Raw backend text is never shown.
- `src/lib/config/env.ts` reads `NEXT_PUBLIC_API_URL`.

## Tests

`npm test` runs `tests/api-client.test.ts` (success, error envelope, `503` success envelope, network failure, missing config) and `tests/sign-in.test.ts` (login messages). The tests need no backend.
