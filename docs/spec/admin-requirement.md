# Admin Login — Requirement (ADMIN-01)

> Source: ideas/admin.idea.md · Updated: 2026-12-10
> Status: built (backlog EP-06, US-15 … US-22 Done). Route guard added (FR-56, backlog US-45): every CMS page except `/login` needs an admin session. The admin user pages depend on this login (US-35 … US-37).

## 1. Overview and goals

An administrator signs in to the CMS with email and password. The backend verifies the password against a bcrypt hash stored in the `admin` table and returns a JWT access token and refresh token, both delivered in httpOnly cookies. The CMS gets a `/login` page for this.

Goals:

| ID  | Goal                                                                               |
| --- | ---------------------------------------------------------------------------------- |
| G1  | An admin can log in from the CMS `/login` page and reach the Dashboard.            |
| G2  | Passwords are never stored or returned in plain text.                              |
| G3  | Tokens live only in httpOnly cookies, never in response bodies or browser storage. |
| G4  | The first admin account can be created without a sign-up API.                      |

## 2. Scope

| In scope                                                  | Out of scope                                                                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `POST /api/v1/auth/login` (email + password)              | Admin edit password (ADMIN-02, not in the idea)                                          |
| Access and refresh JWTs in cookies                        | Logout endpoint and token revocation                                                     |
| `POST /api/v1/auth/refresh` (uses the refresh cookie)     | Admin management: create, list, edit admins through the API                              |
| `admin` table with bcrypt password hash                   | Roles and permissions                                                                    |
| `db:seed` script that creates the first admin from `.env` | Password reset by email                                                                  |
| CMS `/login` page (email and password inputs)             | Session expiry while a page stays open (the session is checked on page load only; FR-56) |

## 3. Affected applications and roles

| Application              | Change                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------- |
| Backend API (`backend/`) | Auth module (login, refresh), `admin` table, seed script, cookie and JWT configuration |
| CMS (`cms/`)             | `/login` page; the login form uses the API client; success redirects to `/`            |

| Role                      | Uses                                                   |
| ------------------------- | ------------------------------------------------------ |
| Administrator             | Logs in on `/login`.                                   |
| Seed operator (developer) | Runs `npm run db:seed` once to create the first admin. |

## 4. Functional requirements

### FR-19 Admin login API

`POST /api/v1/auth/login` checks an email and password. On success it returns the admin's public data and sets both token cookies.

Acceptance criteria:

- [ ] With a registered email and the right password, the response is `200`, `data` contains `{ id, email }` and no password or hash, and two `Set-Cookie` headers set `access_token` and `refresh_token`.
- [ ] A wrong password and an unknown email both return `401` with `error.code = "INVALID_CREDENTIALS"` and the same message.
- [ ] A body missing `email` or `password`, or with a malformed email, returns `400` with `error.code = "BAD_REQUEST"`.
- [ ] The login route is not reachable with a `GET` (`404`).

### FR-20 Access and refresh tokens

Tokens are JWTs (HS256). The access token is signed with `JWT_ACCESS_SECRET` and the refresh token with `JWT_REFRESH_SECRET`. Lifetimes come from `JWT_ACCESS_TTL_SECONDS` (default `900`) and `JWT_REFRESH_TTL_SECONDS` (default `604800`).

Acceptance criteria:

- [ ] The access token payload contains `sub` (admin id), `email` and `type: "access"`; the refresh token payload contains `sub` and `type: "refresh"`.
- [ ] A refresh token is rejected where an access token is expected, and the reverse.
- [ ] Token expiry matches the configured TTL (`exp - iat` equals the TTL).
- [ ] No token value appears in any JSON response body.

### FR-21 Password hashing

Passwords are hashed with bcrypt (cost 12) before they are stored. Verification uses the bcrypt compare function.

Acceptance criteria:

- [ ] The `admin.password` column holds a bcrypt hash (prefix `$2`), never the plain password.
- [ ] Logs and error messages never contain a password or a hash.

### FR-22 Admin table

The `admin` table stores each administrator.

Acceptance criteria:

- [ ] `prisma/schema.prisma` has model `Admin` mapped to table `admin` with `email` unique, `password` and timestamps.
- [ ] A migration creates the table (see the backlog story for the migration).

### FR-23 Refresh endpoint

`POST /api/v1/auth/refresh` reads the `refresh_token` cookie and sets a new `access_token` cookie.

Acceptance criteria:

- [ ] With a valid refresh cookie, the response is `200` and sets a new `access_token` cookie. The `refresh_token` cookie is not changed.
- [ ] With no cookie, an invalid token, or an access token in the refresh cookie, the response is `401` with `error.code = "INVALID_REFRESH_TOKEN"`.
- [ ] If the admin no longer exists, the response is `401` with `INVALID_REFRESH_TOKEN`.

### FR-24 Admin seed

`npm run db:seed` creates the first admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`.

Acceptance criteria:

- [ ] On an empty `admin` table, running the seed creates one admin with a bcrypt hash of `ADMIN_PASSWORD`.
- [ ] Running the seed again with the same email does nothing and exits with code 0.
- [ ] If `ADMIN_EMAIL` or `ADMIN_PASSWORD` is missing, the seed exits with code 1 and names the missing variable.

### FR-25 CMS login page

The CMS has a `/login` page with an email input and a password input. Its layout follows the Claude Design project "Admin Dashboard Organic" (screen "Login"): header with the "A" mark, a two-column layout, a panel titled "Login", square corners, and a footer.

Acceptance criteria:

- [ ] `GET /login` on the CMS returns `200` and the page contains an email input, a password input and a submit button.
- [ ] While the request is pending, the button is disabled and shows "Signing in…".
- [ ] On success, the CMS navigates to `/`.
- [ ] On `INVALID_CREDENTIALS`, the page shows "Email or password is incorrect" and keeps the email value. Other errors show "Sign-in failed. Try again." Raw response bodies are never shown.
- [ ] The login page renders without the app shell (sidebar and header), see FR-12.
- [ ] The panel heading and the submit button read "Login"; while pending, the button reads "Signing in…".

### FR-26 Login request from the CMS

The login form calls the backend through the API client (FR-16) with `credentials: "include"`, so the browser stores the cookies the backend sets.

Acceptance criteria:

- [ ] The form posts JSON `{ email, password }` to `/api/v1/auth/login`.
- [ ] After a successful login, a later `GET /api/v1/auth/refresh` from the same browser succeeds (cookies were stored). Checked in the browser.

### FR-56 CMS route guard

Every CMS page except `/login` needs an admin session. A visitor without one is sent to `/login` (idea: "if not login to page login").

Acceptance criteria:

- [ ] `GET /` and `GET /user` on the CMS without the `access_token` cookie return `307` to `/login`.
- [ ] `GET /login` is never redirected by the guard.
- [ ] When the page loads, the CMS calls `POST /api/v1/auth/refresh`. A `401` or `403` answer sends the visitor to `/login`; a network error shows "The session could not be checked" and does not sign the visitor out.
- [ ] Checked in the browser: opening `/` with no session lands on `/login`; after a successful login the Dashboard opens.

## 5. Non-functional requirements

### NFR-08 Authentication security

- Cookies: `httpOnly`, `sameSite: "lax"`, `path: "/"`, `secure` when `NODE_ENV=production`, `maxAge` equal to the token TTL.
- JWT secrets: `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are required, at least 32 characters, and must differ. The app refuses to start otherwise (`env.ts`).
- Login failures return the same response for unknown email and wrong password, to avoid account enumeration. Timing is equalised by comparing against a dummy hash when the email is unknown.
- Login attempts are logged without the password (`email` and outcome only).

## 6. Functional design

### 6.1 Processing flow (login)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator (CMS /login)
    participant Route as auth.routes.ts
    participant Ctrl as AuthController
    participant Svc as AuthService
    participant Repo as PrismaAdminRepository
    participant Hash as BcryptPasswordHasher
    participant Tok as JwtTokenService
    participant DB as MySQL

    Admin->>Route: POST /api/v1/auth/login { email, password }
    Route->>Ctrl: login(req, res, next)
    Ctrl->>Ctrl: validate body (zod)
    Ctrl->>Svc: login(email, password)
    Svc->>Repo: findByEmail(email)
    Repo->>DB: SELECT admin WHERE email = ?
    DB-->>Repo: admin row or null
    Repo-->>Svc: Admin or null
    Svc->>Hash: compare(password, hash or dummy)
    Hash-->>Svc: match?
    alt match
        Svc->>Tok: signAccess(admin), signRefresh(admin)
        Tok-->>Svc: tokens
        Svc-->>Ctrl: { admin, tokens }
        Ctrl-->>Admin: 200 + Set-Cookie access_token, refresh_token
    else no match
        Svc-->>Ctrl: throw AppError 401 INVALID_CREDENTIALS
        Ctrl-->>Admin: error envelope via error.middleware
    end
```

### 6.2 Processing flow (refresh)

```mermaid
sequenceDiagram
    autonumber
    actor Browser as CMS (browser with cookies)
    participant Route as auth.routes.ts
    participant Ctrl as AuthController
    participant Svc as AuthService
    participant Tok as JwtTokenService
    participant Repo as PrismaAdminRepository
    participant DB as MySQL

    Browser->>Route: POST /api/v1/auth/refresh (refresh_token cookie)
    Route->>Ctrl: refresh(req, res, next)
    Ctrl->>Svc: refresh(req.cookies.refresh_token)
    Svc->>Tok: verifyRefresh(token)
    Tok-->>Svc: { sub } or invalid
    Svc->>Repo: findById(sub)
    Repo->>DB: SELECT admin WHERE id = ?
    DB-->>Repo: admin or null
    Repo-->>Svc: Admin or null
    Svc->>Tok: signAccess(admin)
    Svc-->>Ctrl: { admin, accessToken }
    Ctrl-->>Browser: 200 + Set-Cookie access_token
```

### 6.3 API endpoints

Base path `/api/v1`. Both endpoints are public. Success and error bodies use the standard envelopes (`functional-design.md` §4).

| Method | Path            | Request                                        | Success response                                                      | Status codes  | Error codes                          |
| ------ | --------------- | ---------------------------------------------- | --------------------------------------------------------------------- | ------------- | ------------------------------------ |
| POST   | `/auth/login`   | JSON `{ "email": string, "password": string }` | `200` `data: { id, email }` + cookies `access_token`, `refresh_token` | 200, 400, 401 | `BAD_REQUEST`, `INVALID_CREDENTIALS` |
| POST   | `/auth/refresh` | cookie `refresh_token` (no body)               | `200` `data: { id, email }` + cookie `access_token`                   | 200, 401      | `INVALID_REFRESH_TOKEN`              |

Example login success:

```json
{
  "success": true,
  "data": { "id": 1, "email": "admin@example.com" }
}
```

Example login failure:

```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email or password is incorrect"
  }
}
```

### 6.4 Validation rules

- `email`: required string, valid email format, max 255 characters, trimmed and lower-cased before lookup.
- `password`: required string, 1 to 200 characters. Length is not checked at login (only at creation, in the seed).

New error codes: `INVALID_CREDENTIALS` (401), `INVALID_REFRESH_TOKEN` (401). Both are added to `functional-design.md` §4.3.

### 6.5 Data model

```prisma
model Admin {
  id        Int      @id @default(autoincrement())
  email     String   @unique @db.VarChar(255)
  password  String   @db.VarChar(255)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("admin")
}
```

No relations. Index: the unique index on `email` serves the login lookup.

### 6.6 Layers and names

| Layer      | File                                                               | Responsibility                                                                                      |
| ---------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Route      | `src/routes/auth.routes.ts`                                        | Declares `POST /login` and `POST /refresh`, mounted under `/api/v1/auth`.                           |
| Controller | `src/controllers/auth.controller.ts`                               | Validates the body, calls `AuthService`, sets cookies, sends `ok()`.                                |
| Service    | `src/services/auth.service.ts`                                     | Login and refresh rules. Depends on `AdminRepository`, `PasswordHasher`, `TokenService` interfaces. |
| Repository | `src/repositories/admin.repository.ts`                             | `AdminRepository` interface and `PrismaAdminRepository`.                                            |
| Security   | `src/services/password-hasher.ts`, `src/services/token.service.ts` | Interfaces plus `BcryptPasswordHasher` and `JwtTokenService` implementations.                       |
| Cookies    | `src/utils/auth-cookies.ts`                                        | Cookie names and options (one place).                                                               |
| Seed       | `prisma/seed.ts`                                                   | Creates the first admin (FR-24).                                                                    |

## 7. Impact on existing specs

| Spec                      | Change                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `functional-design.md`    | Endpoints in §3.3 (link here); error codes `INVALID_CREDENTIALS`, `INVALID_REFRESH_TOKEN` in §4.3.                                     |
| `architecture.md`         | New env variables (§5); CORS unchanged (credentials already on); cookies section.                                                      |
| `repository-structure.md` | New files listed in §6.6; `prisma/seed.ts`; CMS `src/app/login/page.tsx`, `src/components/auth/login-form.tsx`, `src/lib/api/auth.ts`. |
| `glossary.md`             | Terms: Admin, access token, refresh token, JWT, bcrypt, httpOnly cookie, seed.                                                         |
| `product-requirements.md` | Feature specs list links to this file; FR-12 notes the `/login` exception.                                                             |

New backend dependencies: `jsonwebtoken`, `bcryptjs`, `cookie-parser` (with types). New env variables:

| Variable                  | App                     | Example                                                    | Required?          | Default  |
| ------------------------- | ----------------------- | ---------------------------------------------------------- | ------------------ | -------- |
| `JWT_ACCESS_SECRET`       | Backend API             | random string, 32+ chars                                   | **Yes**            | —        |
| `JWT_REFRESH_SECRET`      | Backend API             | random string, 32+ chars, different from the access secret | **Yes**            | —        |
| `JWT_ACCESS_TTL_SECONDS`  | Backend API             | `900`                                                      | No                 | `900`    |
| `JWT_REFRESH_TTL_SECONDS` | Backend API             | `604800`                                                   | No                 | `604800` |
| `ADMIN_EMAIL`             | Backend API (seed only) | `admin@example.com`                                        | Only for `db:seed` | —        |
| `ADMIN_PASSWORD`          | Backend API (seed only) | placeholder                                                | Only for `db:seed` | —        |

## 8. Assumptions

| ID    | Assumption                                                                                                                                                                             |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AD-01 | The idea says "bscrypt"; the implementation uses `bcryptjs`, a pure-JavaScript implementation of bcrypt (no native build on Windows). Hash format is standard bcrypt.                  |
| AD-02 | The first admin is created by `db:seed` from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, following the pattern already documented in the root README. There is no sign-up or create-admin API. |
| AD-03 | The idea names only login. The refresh endpoint (FR-23) is included because the idea asks for a refresh token; without it the token has no use. Logout is not included.                |
| AD-04 | Refresh tokens are stateless JWTs (not stored in the database), so they cannot be revoked before they expire. The `admin` table has no token column.                                   |
| AD-05 | The `admin` table has an auto-increment `id` primary key in addition to `email` and `password` (the idea lists only those two).                                                        |
| AD-06 | Token lifetimes: access 15 minutes, refresh 7 days (configurable in seconds).                                                                                                          |
| AD-07 | Cookies use `sameSite: "lax"`. `localhost:3001` (CMS) and `localhost:4000` (API) are same-site, so the cookies are sent on the CMS's credentialed fetch calls.                         |
| AD-08 | After login, the CMS redirects to `/`. Every page except `/login` is guarded (FR-56).                                                                                                  |
| AD-09 | The CMS login page renders without the app shell (FR-25).                                                                                                                              |
| AD-10 | Email is trimmed and lower-cased before lookup. Passwords are compared as given.                                                                                                       |
| AD-11 | Admin tokens carry the audience `admin`; user tokens carry `user` (UA-13). The same secrets are used, so the audience is what keeps an admin token out of user routes and the reverse. |

## 9. Open Questions

| ID    | Question                                                                                                                                                                  | Blocking? |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| OQ-05 | Answered: the Dashboard and all CMS pages except `/login` require a session (FR-56). The guard is a proxy check on the `access_token` cookie plus a refresh on page load. | Yes       |
| OQ-06 | Should there be a logout endpoint that clears the cookies (AD-03)?                                                                                                        | No        |
| OQ-07 | Should admin creation (other than the seed) be a later story?                                                                                                             | No        |
