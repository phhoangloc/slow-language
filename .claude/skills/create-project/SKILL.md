---
name: create-project
description: Build a project end-to-end from its idea file. Reads the main idea (idea/main-idea.md), writes 6 spec documents into docs/spec/, has a sub-agent check that the spec matches the idea, generates a backlog into docs/backlog/, then implements that backlog story by story. Use when the user wants to create, bootstrap, or build a whole project from its idea file.
argument-hint: "[optional: path to the idea file]"
---

# Create Project

Flow, strictly in order: **idea → spec (6 files) → sub-agent review of spec vs idea → backlog → implement the backlog**.
Finish each step before starting the next.

## Step 1 — Read the idea and write the spec

### 1.1 Find the idea file
- Use `$ARGUMENTS` if given.
- Otherwise look for, in this order: `idea/main-idea.md`, `ideas/main-idea.md`, `idea/main.idea.md`, `ideas/main.idea.md`.
- If none exists, tell the user the expected path and stop.

### 1.2 Read the input
1. Read the idea file. Extract: project name, sub-applications and their target folders, tech stack, data/DB setup, environment variables, mandated architecture and patterns, and every explicit requirement.
2. If `docs/spec/` already has files, read them and **update** them instead of overwriting (keep manual edits unless they contradict the idea).

### 1.3 Writing principles
- **Stay faithful to the idea.** Don't invent business features. If the idea describes a blank/skeleton project, specify only the skeleton (e.g. health check, DB connection, default pages, config via `.env`).
- Where the idea is unclear, pick the simplest sensible default and record it under **Assumptions**. Put unresolved points under **Open Questions**.
- All 6 files must be **consistent**: same folder names, env variable names, endpoints and terms (defined in `glossary.md`).
- Write in English, in Markdown, with tables and Mermaid diagrams where they help.
- Each file starts with a title and `> Source: <idea file path> · Updated: <YYYY-MM-DD>`.

### 1.4 Create these 6 files in `docs/spec/`

1. **`product-requirements.md`** (PRD): overview and goals; scope (in / out); users and sub-applications with their roles; functional requirements `FR-xx`, each with testable acceptance criteria; non-functional requirements `NFR-xx` (security, `.env` config, code quality, scalability); assumptions, constraints, Open Questions.
2. **`functional-design.md`**: features per application mapped to `FR-xx`; main processing flow (Mermaid sequence, e.g. client → route → controller → service → repository → DB); API spec (endpoint table: method, path, description, request, response, status codes), standard success/error response format, error conventions; data model (e.g. proposed Prisma schema); screens per front-end app, if any.
3. **`architecture.md`**: overall Mermaid diagram of apps and DB; tech stack table (component, technology, suggested version, rationale); layered architecture and each layer's responsibility; how SOLID and design patterns are applied (Repository, Dependency Injection, Singleton DB client, etc.); env variable table (variable, app, example, required?); error handling, logging, CORS, basic security.
4. **`repository-structure.md`**: full repo tree with a note per folder; detailed tree per app; naming conventions; where `.env` / `.env.example` live; root files (`.gitignore`, `README.md`, scripts).
5. **`development-guidelines.md`**: local setup and run commands per app (install, DB migrate/generate, dev, build, test); TypeScript and lint/format conventions; layer rules (controllers hold no business logic, services never touch the DB directly…); REST conventions (`/api/v1`, resource naming, status codes); testing guidance; git workflow and review checklist.
6. **`glossary.md`**: table `Term | Definition | Context`, covering sub-application names, business terms and every technical term used in the other 5 files.

### 1.5 Self-check
Every `FR-xx` in the PRD appears in `functional-design.md`; env variables, folders and endpoints match across files; every key term is in the glossary. Fix any mismatch before moving on.

## Step 2 — Sub-agent review: does the spec match the idea?

Launch **one** sub-agent (Agent tool, `general-purpose`) with a self-contained prompt that includes the idea file path and `docs/spec/`. Ask it to read the idea file and all 6 spec files, **without editing anything**, and report:
1. **Missing**: each requirement in the idea that the spec doesn't cover (quote the idea line).
2. **Contradictions**: places where the spec conflicts with the idea (tech stack, folders, DB, architecture, patterns, response format…).
3. **Invented scope**: features in the spec that the idea doesn't ask for and that aren't a reasonable skeleton or Assumption.
4. **Inconsistencies between spec files**: names, env variables, endpoints, folders, terms.
5. A final verdict: `MATCH` or `MISMATCH`, with a list of the fixes needed.

Then:
- If the verdict is `MISMATCH`, fix the spec files yourself, then run the review once more with a new sub-agent. Do at most **2 review rounds**. If issues remain after that, list them under **Open Questions** in `product-requirements.md` and continue.
- If an issue can only be settled by the user (e.g. the idea contradicts itself in a way that changes the architecture), stop and ask.
- Tell the user the review result in a few lines.

## Step 3 — Generate the backlog into `docs/backlog/backlog.md`

If the file exists, **update** it: keep IDs, statuses and manual edits; mark removed requirements' items `Obsolete` instead of deleting them.

Principles:
- **Traceability**: every story traces to at least one `FR-xx` / `NFR-xx`, and every FR/NFR is covered by at least one story.
- **Stay within the spec.** Setup and infrastructure work comes from `architecture.md`, `repository-structure.md` and `development-guidelines.md`.
- Use folder names, endpoints, env variables and terms exactly as in the spec.
- Tasks are small (≤ 1 day) and concrete: name the files, folders or commands involved.
- Write in English.

Structure: Epic `EP-xx` → User Story `US-xx` → Task `T-xx`. Group epics by area (e.g. project setup & tooling, backend foundation + DB, API features, front-end apps, quality & docs), adapted to what the spec actually contains.

Each story has:
- `US-xx — <title>` · Epic · Priority (`P0` must / `P1` should / `P2` could) · Estimate (1, 2, 3, 5, 8) · Status `Todo`
- Story: *As a <role>, I want <goal> so that <benefit>.* (technical stories: *As a developer, …*)
- Traces: `FR-xx`, `NFR-xx`
- Acceptance criteria: testable checklist
- Dependencies: other `US-xx`
- Tasks: `- [ ] T-xx <concrete action> (<app/path>)`

P0 = what's needed for the skeleton to run end-to-end. Order stories so dependencies come first.

File layout:
1. Title + `> Source: docs/spec/ · Updated: <YYYY-MM-DD>`
2. **Summary** table: Epic | Stories | Points | Priority mix
3. **Milestones**: Milestone 1 (runnable skeleton), Milestone 2, …
4. **Epics & stories** in full
5. **Traceability matrix**: FR/NFR | Covering stories
6. **Dependency graph** (Mermaid flowchart of `US-xx`)
7. **Assumptions** and **Open Questions**

Cross-check: no FR/NFR without a story, no story without a trace, no unknown or circular dependency.
Show the user a short summary (epics, stories, points, open questions). If an Open Question **blocks** implementation, stop and ask. Otherwise continue.

## Step 4 — Implement the backlog

### 4.1 Queue
Take every story not `Done` / `Obsolete`. Order: dependencies first (topological), then `P0 → P1 → P2`, then milestone, then ID. A story is eligible only when all its dependencies are `Done`. Show the ordered queue before starting.

### 4.2 Loop, one story at a time
1. **Start**: set the story to `In Progress` in `backlog.md`. Print `▶ US-xx — <title>`.
2. **Implement** its tasks one by one:
   - Put files exactly where `repository-structure.md` says and follow `development-guidelines.md` (TypeScript strict, layering, SOLID, response format…).
   - Use env variables by the names in `architecture.md`. Create `.env.example`; create a local `.env` only with placeholder values, and never commit real secrets.
   - Prefer official scaffolding CLIs, run non-interactively. Inspect what they generate and remove unrelated extras (nested `.git`, agent skill folders…), noting it in the backlog.
   - Don't add anything outside the story's scope.
   - Tick each task `- [x]` in `backlog.md` when done.
3. **Verify** against the acceptance criteria: type-check/build, lint and tests for the affected app; for servers, start briefly, call the endpoint (e.g. health check), then stop that process. If an external resource is unreachable (e.g. MySQL not running), verify everything else and add `Verification note: …` under the story.
4. **Finish**: all criteria met → `Done` + `Completed: <YYYY-MM-DD>`. A failure you can't fix after a reasonable attempt → `Blocked` + `Blocker: <reason>`, then **stop the loop** and report.
5. Print `✔ US-xx done` or `✖ US-xx blocked: <reason>`.

### 4.3 Rules
- Strictly sequential: never start a story before the previous one is `Done`.
- The spec wins: if the backlog contradicts `docs/spec/`, follow the spec and note it under the backlog's **Open Questions**.
- For a genuinely ambiguous decision not covered by the spec, choose the simplest consistent option and record it under **Assumptions** in `backlog.md`.
- Keep `backlog.md` updated after every story so the run can resume at any time.
- Stop every process you start for verification, and only those, matched by command line. Never kill processes by port.
- Shell: never put backticks inside double-quoted bash strings. Prefer the Write/Edit tools over large heredocs for code and Markdown.
- Prisma: run `npx prisma generate` after every migration.
- Don't run `git commit` or `git push` unless the user asks.

## Step 5 — Final report

- Files created in `docs/spec/` and `docs/backlog/`, and the sub-agent review verdict
- Stories done / blocked / remaining, with IDs
- How to run each app (commands from `development-guidelines.md`)
- Verification notes, assumptions, and Open Questions for the user
