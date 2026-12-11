---
name: add-feature
description: Add a new feature to the project. Reads the specs in docs/spec/, writes docs/spec/<feature-name>-requirement.md, adds the feature's stories to docs/backlog/backlog.md, then implements every unfinished story in the backlog. Use when the user wants to add, design, or build a new feature.
argument-hint: "<feature-name> [short description]  (or an idea file ideas/<feature-name>-idea.md)"
---

# Add Feature

Flow, strictly in order: **read specs → write requirement → add stories to the backlog → implement the unfinished backlog**.
Finish each step before starting the next.

## Step 0 — Identify the feature

From `$ARGUMENTS`:
- The first word is `<feature-name>` (kebab-case, e.g. `user-management`). The rest, if any, is the feature description.
- If `ideas/<feature-name>-idea.md` (or `idea/<feature-name>-idea.md`) exists, read it as the main description of the feature.
- If there is no feature name, or no description and no idea file, ask the user what the feature should do and stop.

## Step 1 — Read the specs and write the requirement

### 1.1 Read the context
1. Read all core specs in `docs/spec/`: `product-requirements.md`, `functional-design.md`, `architecture.md`, `repository-structure.md`, `development-guidelines.md`, `glossary.md`. If they are missing, tell the user to run `/create-project` first and stop.
2. Read any existing `docs/spec/*-requirement.md` and `docs/backlog/backlog.md`, so you know which features exist and which IDs are taken.
3. Look briefly at the code (layers, Prisma schema, routes, `container.ts`, tests) to understand the current state.

### 1.2 Write `docs/spec/<feature-name>-requirement.md`
If the file already exists, **update** it: keep IDs and manual edits, and add or adjust items.

Start with a title and `> Source: <idea file or "user request"> · Updated: <YYYY-MM-DD>`, then include:
1. **Overview and goals**
2. **Scope**: in scope / out of scope
3. **Affected applications and roles**
4. **Functional requirements**: continue the global numbering after the highest `FR-xx` found in the PRD and other requirement files; each with testable acceptance criteria
5. **Non-functional requirements**: new `NFR-xx` only if needed; otherwise reference the existing NFRs that apply
6. **Functional design**:
   - Processing flow (Mermaid sequence: route → controller → service → repository → DB)
   - API endpoints table (method, path under `/api/v1`, request, response, status codes, error codes) in the **standard response format**
   - Data model changes (Prisma models, relations, indexes, `@@map`/`@map` snake_case)
   - Validation rules and new error codes
7. **Impact on existing specs**: new env variables, folders, terms, error codes
8. **Assumptions** and **Open Questions**

Rules:
- Stay faithful to the request. Don't invent features beyond it. Where something is unclear, pick the simplest option that fits the existing architecture and record it under Assumptions.
- Follow `architecture.md` and `development-guidelines.md` exactly: layers, interfaces + constructor injection wired in `container.ts`, `AppError`, `ApiResponse`, naming, `/api/v1` REST conventions.
- Write in English.

If an Open Question **blocks** the design (e.g. a missing business rule that changes the data model), stop and ask the user before going on.

## Step 2 — Add the stories to `docs/backlog/backlog.md`

Add the feature to the **existing** backlog file, in the same format. Don't change existing stories, except to note a dependency.

- Add a new epic `EP-xx — <Feature name>` (or reuse an epic that clearly fits). **IDs continue globally** after the highest existing `EP-xx`, `US-xx`, `T-xx`.
- Each story has: `US-xx — <title>` · Epic · Priority (P0/P1/P2) · Estimate (1/2/3/5/8) · Status `Todo`; a user story sentence; Traces (`FR-xx`/`NFR-xx`); testable acceptance criteria; Dependencies; tasks `- [ ] T-xx <action> (<app/path>)`.
- Typical order: data model + migration → repository (+ interface) → service (+ interface) → controller + routes + `container.ts` wiring → tests (mocked repositories, see `tests/helpers.ts`) → docs/spec sync.
- Every FR of the feature is covered by at least one story; every backend change includes automated tests.
- Update the backlog's **Summary** table, add a **Milestone** for the feature, and extend the **Traceability matrix**, **Dependency graph**, **Assumptions** and **Open Questions**. Update the `Updated:` date.

Cross-check: no uncovered FR, no story without a trace, no unknown or circular dependency.
Show the user a short summary (requirements, new stories, points, open questions).

## Step 3 — Implement the unfinished backlog

### 3.1 Queue
Take **every** story in `docs/backlog/backlog.md` that is not `Done` / `Obsolete` (the new feature's stories plus anything left over from before). Order: dependencies first, then `P0 → P1 → P2`, then milestone, then ID. A story is eligible only when all its dependencies are `Done`. Show the ordered queue before starting.

### 3.2 Loop, one story at a time
1. **Start**: set the story to `In Progress` in `backlog.md`. Print `▶ US-xx — <title>`.
2. **Implement** its tasks one by one, following `docs/spec/` and `<feature-name>-requirement.md`:
   - Files where `repository-structure.md` says; conventions from `development-guidelines.md`.
   - Env variables by name; add new ones to `src/config/env.ts` and `.env.example`.
   - Schema changes: `npx prisma migrate dev --name <feature-name>-<change>`, then `npx prisma generate`.
   - Nothing outside the story's scope. Tick each task `- [x]` when done.
3. **Verify** against the acceptance criteria: `npm run typecheck`, `npm run lint`, `npm run build`, `npm test` in `backend/`; for new endpoints, start the server briefly, call them, then stop that process. If the database is unreachable, verify everything else and add `Verification note: …`.
4. **Finish**: criteria met → `Done` + `Completed: <YYYY-MM-DD>`. A failure you can't fix after a reasonable attempt → `Blocked` + `Blocker: <reason>`, then **stop the loop** and report.
5. Print `✔ US-xx done` or `✖ US-xx blocked: <reason>`.

### 3.3 Rules
- Strictly sequential: never start a story before the previous one is `Done`.
- The spec wins: if the backlog contradicts the specs, follow the specs and note it under the backlog's **Open Questions**.
- Keep `backlog.md` updated after every story so the run can resume at any time.
- Stop every process you start for verification, and only those, matched by command line or its own PID. Never kill processes by port.
- On Windows, Git Bash can't send SIGINT to a native `node.exe`. To check a running server, start it from a small node script that calls the endpoint and then does `process.emit('SIGINT', 'SIGINT')`.
- Shell: never put backticks inside double-quoted bash strings. Prefer the Write/Edit tools over large heredocs for code and Markdown. When patching text from JS, use a replacement function (`s.replace(x, () => text)`).
- Run `npx prettier --write` on changed files so `prettier --check` stays clean.
- Don't run `git commit` or `git push` unless the user asks.

## Step 4 — Sync the core specs

Where the feature changed shared facts, update the core specs so all documents stay consistent:
- `functional-design.md`: new endpoints and error codes in the API tables, linking to `<feature-name>-requirement.md`
- `architecture.md`: new env variables, dependencies, patterns
- `repository-structure.md`: new folders or files
- `glossary.md`: new terms
- `product-requirements.md`: add the feature to a **Feature specs** list linking to its requirement file
- `backend/README.md` / root `README.md`: new run steps, endpoints or env variables

## Step 5 — Final report

Report: files created or updated, stories done / blocked / remaining, migrations applied, how to try the feature (example requests), verification notes, assumptions, and Open Questions for the user.
