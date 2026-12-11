# Backend Project — Functional Design

> Source: ideas/main.idea.md, ideas/cms.frontend.md, ideas/home.frontend.md · Updated: 2026-12-11

This document maps the features of the **Backend API** (`backend/`) to the requirements in `product-requirements.md`, and defines the request flow, API contract, response format and data model.

## 1. Feature map

| Feature                      | Requirements  | Endpoint(s) / component                                        |
| ---------------------------- | ------------- | -------------------------------------------------------------- |
| Environment configuration    | FR-01         | `src/config/env.ts`                                            |
| Database connection          | FR-02         | `src/database/prisma.ts`                                       |
| Health check                 | FR-03         | `GET /api/v1/health`                                           |
| Root information             | FR-04         | `GET /` (`src/routes/root.routes.ts`, mounted at app root)     |
| Standard response format     | FR-06         | `src/utils/api-response.ts`                                    |
| Unknown route handling (404) | FR-05         | `src/middlewares/not-found.middleware.ts`                      |
| CMS shell and navigation     | FR-12, NFR-06 | `cms/src/components/layout/`                                   |
| CMS Dashboard page           | FR-13, FR-18  | `cms/src/app/page.tsx`                                         |
| Backend status card          | FR-14         | `cms/src/components/dashboard/backend-status-card.tsx`         |
| CMS configuration            | FR-15, NFR-07 | `cms/src/lib/config/env.ts`                                    |
| CMS API client               | FR-16         | `cms/src/lib/api/`                                             |
| CMS design system            | FR-17         | `cms/src/app/globals.css`, `cms/src/components/ui/`            |
| Home project configuration   | FR-27         | `home/src/lib/config/env.ts`                                   |
| Home site header and footer  | FR-28, FR-30  | `home/src/components/layout/`                                  |
| Home theme toggle            | FR-29, NFR-09 | `home/src/components/layout/theme-toggle.tsx`                  |
| Home hero and content area   | FR-31, FR-32  | `home/src/app/page.tsx`, `home/src/components/home/`           |
| Home API client              | FR-34         | `home/src/lib/api/`                                            |
| Home design system           | FR-33         | `home/src/app/globals.css`, `home/src/components/ui/`          |
| Centralized error handling   | FR-07         | `error.middleware.ts`, `src/errors/app-error.ts`               |
| Layered architecture         | FR-08         | all of `src/routes`, `controllers`, `services`, `repositories` |
| Dependency injection         | FR-09         | `src/container.ts`                                             |
| Versioned RESTful API        | FR-10         | `src/routes/index.ts` (`API_PREFIX = "/api/v1"`)               |
| Developer commands           | FR-11         | `package.json` scripts                                         |

Only the health check and root endpoints are functional in this skeleton. Other features will add rows to this table through `add-feature`.

## 2. Main processing flow

Sequence for `GET /api/v1/health` (the main flow every future endpoint will follow):

```mermaid
sequenceDiagram
    autonumber
    actor Client as API client
    participant Mw as Middlewares (helmet, cors, json, request logger)
    participant Route as health.routes.ts
    participant Ctrl as HealthController
    participant Svc as HealthService
    participant Repo as PrismaHealthRepository
    participant DB as MySQL

    Client->>Mw: GET /api/v1/health
    Mw->>Route: forward request
    Route->>Ctrl: getHealth(req, res, next)
    Ctrl->>Svc: getStatus()
    Svc->>Repo: ping()
    Repo->>DB: SELECT 1
    alt database reachable
        DB-->>Repo: 1
        Repo-->>Svc: true
        Svc-->>Ctrl: { status: "ok", database: "up", uptimeSeconds }
        Ctrl-->>Client: 200 success envelope
    else database unreachable
        DB-->>Repo: error
        Repo-->>Svc: false
        Svc-->>Ctrl: { status: "error", database: "down", uptimeSeconds }
        Ctrl-->>Client: 503 success envelope with status error
    end
```

Error path (any layer throws):

```mermaid
flowchart LR
    T[Layer throws] --> N[next(err)]
    N --> E[error.middleware.ts]
    E -->|AppError| A[status + code + message from AppError]
    E -->|SyntaxError from JSON parser| B[400 BAD_REQUEST]
    E -->|other| C[500 INTERNAL_ERROR, generic message in production]
    A --> R[Error envelope]
    B --> R
    C --> R
```

## 3. API specification

Base path: `/api/v1`, with one exception: `GET /` is mounted at the application root and is not versioned. Content type: `application/json`. All endpoints are public (no authentication in this skeleton).

| Method | Path             | Description                 | Request | Success response                            | Status codes |
| ------ | ---------------- | --------------------------- | ------- | ------------------------------------------- | ------------ |
| GET    | `/`              | API information             | none    | `data: { name, version, apiBase }`          | 200          |
| GET    | `/api/v1/health` | Liveness and database check | none    | `data: { status, database, uptimeSeconds }` | 200, 503     |

Any other path returns `404 NOT_FOUND` (error envelope).

### 3.1 `GET /`

Response `200`:

```json
{
  "success": true,
  "data": {
    "name": "backend",
    "version": "1.0.0",
    "apiBase": "/api/v1"
  }
}
```

### 3.2 `GET /api/v1/health`

Response `200` (database up):

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "database": "up",
    "uptimeSeconds": 42.5
  }
}
```

Response `503` (database down):

```json
{
  "success": true,
  "data": {
    "status": "error",
    "database": "down",
    "uptimeSeconds": 42.5
  }
}
```

**Deliberate exception:** health responses always use the success envelope, including the `503` state. The health check itself succeeded in describing the state; the HTTP status tells load balancers the instance is unhealthy. No error envelope is used for `/health`.

### 3.3 Auth and user endpoints

The endpoints below are built or planned in their own requirement files; each file holds the full request, response and status-code table.

| Feature                                           | Endpoints                                                                                                                                                                                                                                                                                                                                           | Requirement file                                                                                               |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Admin login (ADMIN-01, built)                     | `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`                                                                                                                                                                                                                                                                                              | [`admin-requirement.md`](admin-requirement.md)                                                                 |
| User accounts (USER-01 … USER-07, built)          | `POST /api/v1/users`, `POST /api/v1/users/activate`, `POST /api/v1/users/login`, `POST /api/v1/users/refresh`, `POST /api/v1/users/logout`, `POST /api/v1/users/google`; own profile `GET /api/v1/users/me`, `PATCH /api/v1/users/me`, `POST /api/v1/users/me/confirm`; admin `GET` and `POST /api/v1/admin/users`, `PATCH /api/v1/admin/users/:id` | [`user-requirement.md`](user-requirement.md)                                                                   |
| File management (FILE-01 … FILE-04, built)        | `POST /api/v1/admin/files`, `GET /api/v1/admin/files`, `GET`/`PATCH`/`DELETE /api/v1/admin/files/:id`, `PUT /api/v1/admin/files/:id/content`; public `GET /file/:name` (`file-requirement.md`)                                                                                                                                                      |
| Dictation creation (DICTATION-01, built)          | `POST /api/v1/admin/dictations`                                                                                                                                                                                                                                                                                                                     | [`dictation-requirement.md`](dictation-requirement.md)                                                         |
| Dictation view (DICTATION-02, built)              | `GET /api/v1/admin/dictations`, `GET /api/v1/admin/dictations/:id`                                                                                                                                                                                                                                                                                  | [`dictation-requirement.md`](dictation-requirement.md)                                                         |
| Dictation edit (DICTATION-03, built)              | `PATCH /api/v1/admin/dictations/:id`                                                                                                                                                                                                                                                                                                                | [`dictation-requirement.md`](dictation-requirement.md)                                                         |
| Dictation delete (DICTATION-04, built)            | `DELETE /api/v1/admin/dictations/:id` (removes the row and its mp3)                                                                                                                                                                                                                                                                                 |
| Dictation from YouTube (DICTATION-05, built)      | `POST /api/v1/admin/dictations/from-youtube` (JSON `url`, optional `name`)                                                                                                                                                                                                                                                                          |
| Public dictation list (DICTATION-06, built)       | `GET /api/v1/dictations` (no token)                                                                                                                                                                                                                                                                                                                 | 200 `data` array of `{ id, name, slug, fileUrl }`                                                              |
| Public dictation page (DICTATION-06, built)       | `GET /api/v1/dictations/:slug` (no token)                                                                                                                                                                                                                                                                                                           | 200 `data` `{ name, slug, fileUrl, subtitle }`, 404 `DICTATION_NOT_FOUND`                                      |
| Public preview from file (DICTATION-06, built)    | `POST /api/v1/dictations/preview/file` (no token, multipart `file`)                                                                                                                                                                                                                                                                                 | 200 `data` `{ name, subtitle }`; nothing is stored                                                             |
| Public preview from YouTube (DICTATION-06, built) | `POST /api/v1/dictations/preview/youtube` (no token, JSON `url`)                                                                                                                                                                                                                                                                                    | 200 `data` `{ name, subtitle }`; nothing is stored                                                             |
| Public preview audio (DICTATION-06, built)        | `GET /api/v1/dictations/preview/audio/:id` (no token, Range supported)                                                                                                                                                                                                                                                                              | 200 or 206 `audio/mpeg`; 404 `PREVIEW_AUDIO_NOT_FOUND` (kept in memory for `PREVIEW_AUDIO_TTL_SECONDS`, UA-73) |

### 3.4 Blog endpoints (BLOG-01)

`POST /api/v1/admin/blogs` creates a post (JSON body, FR-100), `GET /api/v1/admin/blogs` lists them (FR-104), `GET`, `PATCH` and `DELETE /api/v1/admin/blogs/:id` read, change and remove one post (FR-105 to FR-107), and `POST /api/v1/admin/blogs/images` uploads a blog image (multipart `file`, FR-101). All need the admin cookie. Details and the response shapes are in `docs/spec/blog-requirement.md` §6.2.

## 4. Standard response format

### 4.1 Success envelope

```json
{
  "success": true,
  "data": {}
}
```

Helpers in `src/utils/api-response.ts`: `ok(res, data, status = 200)` (also used for the health `503`, called as `ok(res, data, 503)`), and `created(res, data)` (201). The response object comes first so the helpers can send the reply directly. Lists (future) will add `"meta": { "page", "pageSize", "total" }` next to `data`.

### 4.2 Error envelope

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Route GET /does-not-exist not found"
  }
}
```

Optional field `error.details` (array or object) is included only for validation-style errors; never includes stack traces.

### 4.3 Error codes

| HTTP status | `error.code`          | When                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400         | `BAD_REQUEST`         | Malformed JSON body or invalid request input                                                                                                                                                                                                                                                                                                                                                                                          |
| 404         | `NOT_FOUND`           | No route matches                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 500         | `INTERNAL_ERROR`      | Unexpected exception                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 503         | `SERVICE_UNAVAILABLE` | Reserved for future endpoints that must return an error when a dependency is down. `/health` does not use it (see §3.2: success envelope with `status: "error"`). Also returned by `POST /api/v1/users` when the activation mail cannot be sent (see [user-requirement.md](user-requirement.md)), and by `POST /api/v1/admin/dictations` when `GEMINI_API_KEY` is not set (see [dictation-requirement.md](dictation-requirement.md)). |

Error codes of the auth and user features (defined in [admin-requirement.md](admin-requirement.md) and [user-requirement.md](user-requirement.md)). All codes below are built:

| HTTP status | `error.code`               | When                                                                                                                                              |
| ----------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 401         | `INVALID_CREDENTIALS`      | Unknown email or wrong password on login (same message for both)                                                                                  |
| 401         | `INVALID_REFRESH_TOKEN`    | Refresh cookie missing, invalid or expired                                                                                                        |
| 401         | `INVALID_GOOGLE_TOKEN`     | Google ID token fails verification                                                                                                                |
| 401         | `UNAUTHORIZED`             | Admin route without a valid admin access token; own-profile route without a valid user access token                                               |
| 403         | `ACCOUNT_NOT_ACTIVE`       | Login or refresh while the account is not activated                                                                                               |
| 403         | `ACCOUNT_BANNED`           | Login or refresh while `isBanned` is true                                                                                                         |
| 400         | `INVALID_ACTIVATION_TOKEN` | Activation token invalid or expired                                                                                                               |
| 409         | `USERNAME_TAKEN`           | Registration or admin create/edit with a used username                                                                                            |
| 409         | `EMAIL_TAKEN`              | Registration or admin create/edit with a used email                                                                                               |
| 404         | `NOT_FOUND`                | Admin edit of an unknown user id                                                                                                                  |
| 404         | `FILE_NOT_FOUND`           | Admin view, edit or delete of an unknown file id                                                                                                  |
| 409         | `FILE_NAME_TAKEN`          | Upload or rename to a name whose slug another file already uses                                                                                   |
| 413         | `FILE_TOO_LARGE`           | Upload larger than `FILE_MAX_BYTES`                                                                                                               |
| 400         | `INVALID_CONFIRM_CODE`     | Profile change code is wrong, expired or missing; after 5 wrong codes the pending change is deleted (USER-07)                                     |
| 404         | `DICTATION_NOT_FOUND`      | Dictation detail, edit or delete with an id that does not exist (DICTATION-02, DICTATION-04)                                                      |
| 409         | `DICTATION_NAME_TAKEN`     | Dictation create with a name whose slug another dictation already uses (DICTATION-01)                                                             |
| 409         | `BLOG_NAME_TAKEN`          | Blog create with a name whose slug another post already uses (BLOG-01, UA-74)                                                                |
| 404         | `BLOG_NOT_FOUND`           | Blog detail, edit or delete with an id that does not exist (BLOG-02 to BLOG-04)                                                              |
| 502         | `SUBTITLE_FAILED`          | Gemini cannot create the subtitle of the mp3 (error answer, empty or not a list of timed sentences, or timeout); nothing is stored (DICTATION-01) |
| 502         | `YOUTUBE_DOWNLOAD_FAILED`  | The YouTube audio could not be downloaded (yt-dlp failed, timed out after 10 minutes, or is missing); nothing is stored (DICTATION-05)            |

## 5. Error conventions

- Services and repositories throw `AppError(statusCode, code, message, details?)` for expected failures.
- Controllers never format errors themselves; they pass them to `next(err)`.
- `error.middleware.ts` is the only place that writes error responses.
- Unexpected errors are logged with full detail on the server and returned generically to the client.

## 6. Data model

The skeleton defines **no tables**. `prisma/schema.prisma` contains the datasource and generator blocks only.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

The health check uses `SELECT 1` (`prisma.$queryRaw`), which needs no table. Future features add models here and run `db:migrate`, then `db:generate`.

## 7. Screens

The Backend API has no screens. The CMS screens are in §8.

## 8. CMS screens (`cms/`)

Every CMS page is rendered inside the app shell: sidebar (one item, Dashboard, collapsible) and header with the page title (FR-12). There is no login in this release (A-16).

### 8.1 Dashboard (`/`)

| Item              | Value                                                                  |
| ----------------- | ---------------------------------------------------------------------- |
| Route             | `/`                                                                    |
| Purpose           | Show the CMS home and whether the backend is reachable (FR-13, FR-14). |
| Data shown        | Backend status from `GET /api/v1/health`.                              |
| Actions           | None.                                                                  |
| Backend endpoints | `GET /api/v1/health` only.                                             |
| Content area      | Empty panel "No data yet" (FR-18, A-17).                               |

Backend status card states:

| Condition                                                 | Card text                     | Badge class    |
| --------------------------------------------------------- | ----------------------------- | -------------- |
| Request pending (loading)                                 | Checking…                     | `tag-neutral`  |
| `200`, `database: "up"`                                   | Connected                     | `tag-accent-2` |
| `503`, `database: "down"`                                 | Database unavailable          | `tag-accent`   |
| `ApiError` `NETWORK_ERROR` (backend down or CORS blocked) | Backend unreachable           | `tag-outline`  |
| `NEXT_PUBLIC_API_URL` unset (no request sent)             | Backend URL is not configured | `tag-outline`  |

Client error handling: the card never shows a raw error body or stack trace; it maps the states above.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator (browser)
    participant Page as Dashboard page (cms /)
    participant Client as API client (cms/src/lib/api)
    participant API as Backend API (:4000)
    participant DB as MySQL

    Admin->>Page: open /
    Page->>Client: getHealth()
    Client->>API: GET /api/v1/health (credentials: include)
    API->>DB: SELECT 1
    alt database reachable
        DB-->>API: 1
        API-->>Client: 200 success envelope (database up)
        Client-->>Page: data
        Page-->>Admin: Connected
    else database unreachable
        DB-->>API: error
        API-->>Client: 503 success envelope (database down)
        Client-->>Page: data (returned, not thrown)
        Page-->>Admin: Database unavailable
    else backend unreachable or CORS blocked
        Client-->>Page: ApiError NETWORK_ERROR
        Page-->>Admin: Backend unreachable
    end
```

### 8.2 Login and session (ADMIN-01, built)

The `/login` page (FR-25) signs in through `POST /api/v1/auth/login`. The backend sets httpOnly cookies `access_token` and `refresh_token` on the API origin; the browser never reads them. The API client keeps `credentials: "include"`. The Dashboard is not guarded yet (AD-08, OQ-05): the refresh retry and the redirect when the session ends are not built, so an expired session is shown as a failed backend call. See [`admin-requirement.md`](admin-requirement.md).

## 9. Home screens (`home/`)

The home site is public: a visitor opens it in a browser and no login is needed (A-21, OQ-10). Every page is rendered inside the site header and footer (FR-28, FR-30). The home app calls no backend endpoint in this release (FR-34, A-29).

### 9.1 Home (`/`)

| Item              | Value                                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------- |
| Route             | `/`                                                                                          |
| Purpose           | Introduce the site: the hero text and where the posts and videos will appear (FR-31, FR-32). |
| Data shown        | Static text from the design. No backend data.                                                |
| Actions           | Theme toggle in the header (FR-29). Header link back to `/`.                                 |
| Backend endpoints | None.                                                                                        |
| Content area      | Empty state "Nothing at this level yet. Maybe next week." (FR-32, A-25).                     |

Page states:

| Condition                 | What the visitor sees                                         |
| ------------------------- | ------------------------------------------------------------- |
| Always (static page)      | Header, hero, empty content area, footer.                     |
| Theme light               | Honeydew paper, navy text.                                    |
| Theme dark (after toggle) | Deep navy background, honeydew text. Resets on reload (A-26). |

```mermaid
sequenceDiagram
    autonumber
    actor Visitor as Visitor (browser)
    participant Layout as Root layout (src/app/layout.tsx)
    participant Page as Home page (src/app/page.tsx)
    participant Toggle as ThemeToggle (client)

    Visitor->>Layout: open /
    Layout->>Page: render static hero and empty content area
    Page-->>Visitor: HTML with header, hero, empty state, footer
    Visitor->>Toggle: click "Toggle theme"
    Toggle-->>Visitor: data-theme on html switches light/dark
```

No API call is made, so no error states are needed on this page. When a content endpoint arrives (OQ-09), the content area gets loading, empty and error states as in FR-18.

### 9.2 Pages not built in this release

The design also has writing, post, video, archive and sign-in pages (A-21, A-24). They are open questions (OQ-08, OQ-10). Each needs a content or user endpoint first.
