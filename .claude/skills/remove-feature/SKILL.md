---
name: remove-feature
description: Remove a feature from the project. Finds the feature's stories in docs/backlog/backlog.md, deletes the code, files, database objects and dependencies those stories created, then deletes the stories and cleans the specs. Use when the user wants to remove, drop or delete a feature, project or app.
argument-hint: "<feature-name | epic id (EP-xx) | story ids (US-xx, ...)>"
---

# Remove Feature

Flow, strictly in order: **find the stories → confirm → delete what the stories created → delete the stories → clean the specs → verify**.
Finish each step before starting the next. This skill deletes files and rows. Do not commit or push.

## Step 0 — Identify the feature

1. Take the argument. If it is empty or matches several features, ask the user and stop.
2. Find the feature's spec file `docs/spec/<feature-name>-requirement.md` if it exists. Its `FR-xx` IDs and its title name the feature.
3. If the user removes a whole app (e.g. `home`), treat every story whose path starts with that app's folder as part of the feature.

## Step 1 — Find the related stories (check the backlog)

Open `docs/backlog/backlog.md`. A story is **related** when any of these is true:
- its `· Epic EP-xx` is an epic of the feature (the epic title names the feature, or the epic's traces are the feature's FR-xx);
- its `Traces:` line contains one of the feature's FR-xx or NFR-xx IDs;
- its title or user-story sentence names the feature;
- its tasks name files or folders that belong only to the feature.

Build the list: story ID, title, status, and the artifacts from its tasks (file paths in backticks, migrations, routes, endpoints, CMS pages, env variables, npm packages, tables and columns).

Then check for **outside dependencies**: any story **not** in the list whose `Dependencies:` names a related story. If one exists, stop and ask the user whether to remove it too or keep it and change its dependency.

## Step 2 — Confirm

Show the user, before any deletion:
- the stories to delete, with IDs and titles;
- the artifacts that will be deleted (files, folders, tables, columns, packages, env variables);
- the spec sections that will be removed.

Ask once. Continue only after a yes. Deleting is final: this project is not under git, so take a copy first into the scratchpad folder if the folder is large.

## Step 3 — Delete what the stories created

For each related story, in reverse dependency order (dependents first):

1. **Files and folders** named in its tasks: delete them, but only if no story that stays uses them. Check with `Grep` for imports and paths before deleting.
2. **Wiring**: remove the imports, container or composition-root lines, router mounts, and middleware that point at the deleted files. Keep the rest of each file intact.
3. **npm packages** added by the story: `npm uninstall <package>` in that app's folder.
4. **Environment variables** added by the story: remove them from `.env` and `.env.example` (only the variable lines, not other settings), and from the README env table.
5. **Database**: never edit an applied migration. Create a new migration that drops the tables and columns the story added:
   - `npx prisma migrate dev` does not run non-interactively. Instead run `npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --script`, save the SQL into a new folder `prisma/migrations/<timestamp>_remove_<feature>/migration.sql`, read it, then run `npx prisma migrate deploy` and `npx prisma generate`.
   - Read the SQL before deploying. Prisma warns when a column still holds data; report that count to the user.
   - Stop any dev server of that app first, so `prisma generate` can replace its DLL.
   - Remove the models and enums from `prisma/schema.prisma` first, so the diff shows the drop.

## Step 4 — Delete the stories

In `docs/backlog/backlog.md`:
1. Delete each related story's whole section, from its `####` heading up to the next `####` or `###` heading.
2. Delete the story's rows from every table: Summary (update the epic row and the total), Traceability matrix, Verification log, Assumptions, Open Questions.
3. Remove the story from other stories' `Dependencies:` lines, if any remain.
4. In the Milestones table, delete a milestone when all its stories are removed; otherwise remove only the removed story IDs from its row.
5. In the Summary, delete the epic row when all its stories are removed. Recount the total stories, points, and the P0/P1 mix from the remaining story headers (`· Priority Px · Estimate n`), then write them into the total row.
6. Set the `Updated:` date in the header.

## Step 5 — Clean the specs

1. Delete `docs/spec/<feature-name>-requirement.md` if it exists.
2. In `docs/spec/product-requirements.md`: remove the feature's `FR-xx` sections, its rows in the sub-application, feature and assumption tables, and its open questions. Keep the numbering of the other IDs.
3. In `functional-design.md`, `architecture.md`, `repository-structure.md`, `development-guidelines.md`, `glossary.md` and `README.md`: remove the rows and sections that describe the feature's endpoints, screens, files, env variables, commands and terms.
4. Ask before deleting the idea file `ideas/<feature-name>.idea.md` (or `ideas/<feature-name>.frontend.md`). Delete it only when the user says yes.

## Step 6 — Verify

1. Search the whole project (excluding `node_modules`, `dist`, `.next`) for the feature's names, endpoint paths, env variables, table and file names. Each hit must be removed or justified; report the ones kept.
2. For each app that changed, run its checks:
   - `backend/`: `npx tsc --noEmit`, `npx eslint src tests`, `npx vitest run`.
   - `cms/` (and any other app): `npm run lint`, `npm run build` (type-checks), `npm test` if it exists.
3. If a backend or CMS server was running from this session, stop only the processes you started. Never kill by port.

## Step 7 — Report

Tell the user, plainly:
- the stories deleted (IDs and count) and the epics or milestones removed;
- the files, folders, packages, env variables and tables deleted;
- the migration created, its SQL, and any data it drops;
- the spec sections changed;
- the verification results, with the exact output lines of failed checks;
- anything kept on purpose (e.g. a shared file that still has a leftover import).

## Rules

- Do not delete a shared file that a kept story uses. Remove only the feature's part of it, and say so.
- If a check fails after removal and the fix is not obvious, stop and report instead of guessing.
- Never delete a story that is not related, even if it looks similar.
- The `create-project` skill says to mark removed items `Obsolete` instead of deleting them. This skill deletes on purpose, as the user asked; mention the difference in the report if the user did not ask for deletion explicitly.
