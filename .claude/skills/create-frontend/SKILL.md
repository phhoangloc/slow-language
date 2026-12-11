---
name: create-frontend
description: Add a front-end application to the project from an idea given in the prompt. Reads the idea (a file path or text in the arguments), reads docs/spec/, updates the 6 core spec files for the front-end, adds its stories to docs/backlog/backlog.md, then implements every unfinished story. Use when the user wants to create or build a front-end, admin panel, web app or UI for the existing backend.
argument-hint: "<idea file path, e.g. ideas/frontend.idea.md> | <idea text>"
---

# Create Front-end

Flow, strictly in order: **read the idea → read the specs → update the 6 spec files → update the backlog → implement the unfinished backlog**.
Finish each step before starting the next.

## Step 1 — Read the idea from the prompt

`$ARGUMENTS` is the idea:
- If it is (or names) a file, read it. Try it as given, then under `ideas/` and `idea/` (e.g. `admin-fe.idea.md` → `ideas/admin-fe.idea.md`).
- Otherwise treat the text itself as the idea.
- If it is empty, ask the user for the idea and stop.

Extract: app name and **target folder** (e.g. `admin/`, `home/`, `frontend/`), framework and libraries, pages/screens, which backend APIs each page uses, who uses it (admin, user, visitor), auth needs, styling, env variables, and any explicit requirement.
If the idea gives no framework, use **Next.js (App Router) + TypeScript + Tailwind CSS** and record it as an Assumption. If it gives no folder, use a kebab-case name of the app.

## Step 2 — Read the specs and the current state

1. Read the 6 core specs in `docs/spec/`: `product-requirements.md`, `functional-design.md`, `architecture.md`, `repository-structure.md`, `development-guidelines.md`, `glossary.md`. If they are missing, tell the user to run `/create-project` first and stop.
2. Read every `docs/spec/*-requirement.md` and `docs/backlog/backlog.md`: existing endpoints, cookies, error codes and the highest `FR-xx`, `NFR-xx`, `EP-xx`, `US-xx`, `T-xx`.
3. Look at the backend facts the front-end depends on: `backend/src/routes/`, the standard response format, auth cookies (names, paths, SameSite), `CORS_ORIGINS`, `PORT`.
4. Check whether the target folder already exists, so you update rather than overwrite.

## Step 3 — Update the 6 spec files

Update them in place. Keep existing content, IDs and manual edits, and add `· Updated: <YYYY-MM-DD>` to each header. The 6 files must stay **consistent** with each other and with the backend: same folder names, env variables, endpoints, cookie names and terms.

1. **`product-requirements.md`**: add the front-end to the sub-applications table and the scope. Add new `FR-xx` (continuing the global numbering), one per page or user-visible behaviour, each with testable acceptance criteria. Add `NFR-xx` only if needed (e.g. responsive layout, accessibility). Add Assumptions and Open Questions.
2. **`functional-design.md`**: add a **Screens** section with, per page: route, purpose, data shown, actions, **which backend endpoints it calls**, and loading, empty and error states (how each error code is shown). Add the auth flow on the client (login, refresh on `401`, logout, redirect when not signed in). Add a Mermaid sequence for the main flow (page → API client → backend).
3. **`architecture.md`**: update the overall diagram with the front-end app. Add rows to the tech stack table (framework, styling, versions), describe the front-end architecture (pages, components, API client layer, state), and add the env variables (e.g. `NEXT_PUBLIC_API_URL`) and the front-end port. Describe how cookies and CORS work between the apps: the backend `CORS_ORIGINS` must include the front-end origin, and requests use `credentials: 'include'`.
4. **`repository-structure.md`**: add the front-end folder to the repository tree and a detailed tree of the app (e.g. `src/app/`, `src/components/`, `src/lib/api/`, `src/types/`), naming conventions, and where its `.env.local` / `.env.example` live.
5. **`development-guidelines.md`**: add setup and run commands for the app (install, dev, build, lint, test), its port, coding conventions (components, data fetching, error handling through the standard response format), and how to run it together with the backend.
6. **`glossary.md`**: add the app name and new front-end terms (page, component, API client, …).

Rules:
- Stay faithful to the idea. Don't invent pages or features. Use only backend endpoints that exist. If the idea needs an endpoint the backend doesn't have, record it under **Open Questions** (and as a backend story only if the idea clearly asks for it).
- Where something is unclear, pick the simplest option and record it under **Assumptions**.
- Write in English.

Cross-check before going on: every new FR appears in the Screens section; env variables, ports and folders match across files; every endpoint used exists in `functional-design.md`.
If an Open Question **blocks** the work (e.g. a needed endpoint is missing and the idea doesn't say what to do), stop and ask the user.

## Step 4 — Update the backlog

Add the front-end to the **existing** `docs/backlog/backlog.md`, in the same format. Don't change existing stories, except to note a dependency.

- New epic `EP-xx — <App name> front-end`. IDs continue globally after the highest existing `EP-xx`, `US-xx`, `T-xx`.
- Each story has: `US-xx — <title>` · Epic · Priority (P0/P1/P2) · Estimate (1/2/3/5/8) · Status `Todo`; a user story sentence; Traces (`FR-xx`/`NFR-xx`); testable acceptance criteria; Dependencies; tasks `- [ ] T-xx <action> (<app/path>)`.
- Typical order: scaffold the app + tooling + env → API client (standard response format, `credentials: 'include'`, error mapping) + backend `CORS_ORIGINS` update → layout and navigation → auth (login page, guarded routes, refresh, logout) → one story per page or feature → tests → README and spec sync.
- Every new FR is covered by at least one story.
- Update the **Summary** table, add a **Milestone**, and extend the **Traceability matrix**, **Dependency graph**, **Assumptions** and **Open Questions**. Update the `Updated:` date.

Cross-check: no uncovered FR, no story without a trace, no unknown or circular dependency.
Show the user a short summary (new FRs, stories, points, open questions).

## Step 5 — Implement the unfinished backlog

### 5.1 Queue
Take **every** story in `docs/backlog/backlog.md` that is not `Done` / `Obsolete`. Order: dependencies first, then `P0 → P1 → P2`, then milestone, then ID. A story is eligible only when all its dependencies are `Done`. Show the ordered queue before starting.

### 5.2 Loop, one story at a time
1. **Start**: set the story to `In Progress` in `backlog.md`. Print `▶ US-xx — <title>`.
2. **Implement** its tasks one by one, following `docs/spec/`:
   - Scaffold with the official CLI, non-interactively, e.g. `npx create-next-app@latest <folder> --ts --tailwind --eslint --app --src-dir --use-npm --yes`. Then inspect what it generated and remove unrelated extras (nested `.git`, agent instruction files or skill folders it added), noting it in the backlog.
   - Files where `repository-structure.md` says; conventions from `development-guidelines.md`.
   - Env variables by name; create `.env.example` and a local `.env.local` (git-ignored).
   - Call the backend only through the API client. Send cookies with `credentials: 'include'`. Show errors from the standard error body (`error.code`, `error.message`, field `details`).
   - Backend changes (e.g. adding the front-end origin to `CORS_ORIGINS` in `backend/.env` and `.env.example`) belong to their own task and must keep backend tests green.
   - Nothing outside the story's scope. Tick each task `- [x]` when done.
3. **Verify** against the acceptance criteria:
   - In the front-end folder: `npm run lint`, `npm run build` (type-checks too), and `npm test` if tests exist.
   - In `backend/` if it changed: `npm run typecheck`, `npm run lint`, `npm test`.
   - Run it for real: start the backend (if it isn't already running) and the front-end dev server, then fetch each new page and check it returns `200` with the expected content. When browser tools are available, open the page and check the main flow (e.g. log in, see data). Stop only the processes you started.
   - If something external is missing (DB down, no SMTP), verify the rest and add `Verification note: …`.
4. **Finish**: criteria met → `Done` + `Completed: <YYYY-MM-DD>`. A failure you can't fix after a reasonable attempt → `Blocked` + `Blocker: <reason>`, then **stop the loop** and report.
5. Print `✔ US-xx done` or `✖ US-xx blocked: <reason>`.

### 5.3 Rules
- Strictly sequential: never start a story before the previous one is `Done`.
- The spec wins: if the backlog contradicts the specs, follow the specs and note it under the backlog's **Open Questions**.
- Keep `backlog.md` updated after every story so the run can resume at any time.
- Ports: never start a second server on a port that is already in use. Check first (e.g. `curl` the health endpoint) and reuse a running backend. Stop every process you start, and only those, by its own PID or command line. Never kill processes by port.
- On Windows, Git Bash can't send SIGINT to a native `node.exe`; stop servers you started by their Windows PID (`/proc/<pid>/winpid` + `taskkill //PID <winpid> //T //F`).
- Shell: never put backticks inside double-quoted bash strings. Prefer the Write/Edit tools over large heredocs. When patching text from JS, use a replacement function (`s.replace(x, () => text)`).
- Run the app's formatter on changed files so formatting checks stay clean.
- Don't send real emails to addresses you don't own during manual tests.
- Don't run `git commit` or `git push` unless the user asks.

## Step 6 — Final report

Report: spec files updated, new FRs, stories done / blocked / remaining, how to run the front-end together with the backend (commands, URLs, ports), what was verified (including pages opened), verification notes, assumptions, and Open Questions for the user.
