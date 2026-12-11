# User Accounts — Requirement (USER-01 … USER-07)

> Source: ideas/user.idea.md · Updated: 2026-12-10

## 1. Overview and goals

Visitors of the home site can create an account (username, email, password). The account is inactive until the visitor clicks a link in an activation email. Activated users can log in; the login uses JWT access and refresh tokens in httpOnly cookies. Banned users cannot log in. Administrators list, create, edit and ban users in the CMS. Users can also log in with Google. A signed-in user can view and edit their own username and email; each change is confirmed with a code sent to the current email.

Goals:

| ID  | Goal                                                                              |
| --- | --------------------------------------------------------------------------------- |
| G1  | A visitor can register on the home site and activate the account from the email.  |
| G2  | An inactive or banned account cannot log in or refresh its token.                 |
| G3  | Passwords are stored only as bcrypt hashes; tokens live only in httpOnly cookies. |
| G4  | Administrators manage users from the CMS, behind the admin login (ADMIN-01).      |

## 2. Scope

| In scope                                                                                                         | Out of scope                                             |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Registration API and activation by email (USER-01)                                                               | Password reset (not in the idea)                         |
| Token revocation: logout clears the cookies but does not block a copied refresh token (UA-27)                    | Password reset (not in the idea)                         |
| User login, refresh and ban rule in the API (USER-02, USER-06 requirement)                                       | Roles and permissions other than active/banned           |
| Home pages `/signup`, `/login`, `/activate` (USER-01, USER-02)                                                   | Admin login itself (ADMIN-01 in `admin.idea.md`)         |
| Login by Google, with a random-password account (USER-02)                                                        | Resend of the activation email                           |
| Admin list, create, edit and ban of users (USER-03 … USER-06) through `/api/v1/admin/users`                      | The admin access check itself (built by ADMIN-01, US-19) |
| Profile: view and edit own username, email and password, confirmed by a code sent to the current email (USER-07) | —                                                        |

## 3. Affected applications and roles

| Application              | Change                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend API (`backend/`) | `User` table; `profile_change` table; mailer; registration, activation, login, refresh, Google login; own profile endpoints `/users/me` (USER-07); admin user endpoints; env variables |
| Home (`home/`)           | Pages `/signup`, `/login`, `/activate`, `/profile`, `/profile/edit`; API client functions for users and profile                                                                        |
| CMS (`cms/`)             | Navigation item "user"; pages `/user`, `/user/new`, `/user/:id/edit`                                                                                                                   |

| Role            | Uses                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| Visitor         | Registers on `/signup`, activates by email, logs in on `/login`.                                             |
| Registered user | Logs in; cannot log in while inactive or banned; views and edits own username, email and password (USER-07). |
| Administrator   | Manages users in the CMS. Requires the admin access token (ADMIN-01).                                        |

## 4. Functional requirements

### FR-35 User data

Users are stored in table `user`: `username` (6 to 50 characters, unique), `email` (valid, unique), `password` (bcrypt hash), `active` (boolean, default false), `is_banned` (boolean, default false), `created_at`, `updated_at`.

Acceptance criteria:

- [ ] `prisma/schema.prisma` has model `User` mapped to `user`, with the unique indexes on `username` and `email`.
- [ ] A migration creates the table; no response ever contains `password`.

### FR-36 Registration API

`POST /api/v1/users` creates an inactive account and sends the activation email (FR-38).

Acceptance criteria:

- [ ] A valid body `{ "username", "email", "password" }` returns `201` with `data: { id, username, email, active: false }`.
- [ ] `username` shorter than 6 characters or longer than 50 returns `400` `BAD_REQUEST` with `details`.
- [ ] A malformed `email` returns `400` `BAD_REQUEST`.
- [ ] A `password` shorter than 8 characters returns `400` `BAD_REQUEST`.
- [ ] A username already in use returns `409` `USERNAME_TAKEN`; an email already in use returns `409` `EMAIL_TAKEN`.
- [ ] The password is stored as a bcrypt hash (`$2`).

### FR-37 Account activation

`POST /api/v1/users/activate` with body `{ "token" }` sets `active = true`.

Acceptance criteria:

- [ ] A valid activation token returns `200` with `data: { id, active: true }`.
- [ ] A token that is malformed, expired, or signed for another purpose returns `400` `INVALID_ACTIVATION_TOKEN`.
- [ ] Activating an already active account returns `200` with `active: true` (idempotent).

### FR-38 Activation email

After the account is created, the backend sends an email with a link `HOME_PUBLIC_URL/activate?token=…`. The token expires after `JWT_ACTIVATION_TTL_SECONDS` (default 86400).

Acceptance criteria:

- [ ] The mailer is called once per registration with the recipient, a subject and the link.
- [ ] If sending fails, the new account is removed and the response is `503` `SERVICE_UNAVAILABLE`; the failure is logged without the password or token.
- [ ] SMTP credentials are read only from `.env` (NFR-10).

### FR-39 User login

`POST /api/v1/users/login` with body `{ "email", "password" }` checks the password, then the account state.

Acceptance criteria:

- [ ] Right password, active and not banned: `200`, `data: { id, username, email }`, and two `Set-Cookie` headers for `user_access_token` and `user_refresh_token`. No token appears in the body.
- [ ] Unknown email or wrong password: `401` `INVALID_CREDENTIALS` with the same message (a bcrypt compare runs for an unknown email).
- [ ] Right password, `active = false`: `403` `ACCOUNT_NOT_ACTIVE`.
- [ ] Right password, `is_banned = true`: `403` `ACCOUNT_BANNED`.
- [ ] A missing `email` or `password`: `400` `BAD_REQUEST`.

### FR-40 User refresh

`POST /api/v1/users/refresh` reads the `user_refresh_token` cookie and sets a new `user_access_token` cookie.

Acceptance criteria:

- [ ] A valid refresh cookie for an active, not banned user: `200` and a new `user_access_token` cookie.
- [ ] No cookie, invalid token, or an admin token: `401` `INVALID_REFRESH_TOKEN`.
- [ ] The user is banned or no longer active: `403` `ACCOUNT_BANNED` or `ACCOUNT_NOT_ACTIVE`.

### FR-41 Ban rule

A banned account cannot log in or refresh (FR-39, FR-40). Banning itself is done by the administrator (FR-49).

Acceptance criteria:

- [ ] Tested in FR-39 and FR-40 with `is_banned = true`.

### FR-42 Login by Google

The home login page has a "Log in with Google" button. The page sends the Google ID token to `POST /api/v1/users/google`. The backend verifies the token with `GOOGLE_CLIENT_ID`. If the email is not in the database, it creates an inactive account with a random password and a generated username, and sends the activation email (FR-38). If the email exists, the login rules of FR-39 apply.

Acceptance criteria:

- [ ] A token that fails verification returns `401` `INVALID_GOOGLE_TOKEN`.
- [ ] A new email creates an account with `active = false`, a bcrypt-hashed random password, and sends the activation email.
- [ ] An existing email follows FR-39 (no new account, no password change).

### FR-43 Sign-up page

The home page `/signup` has username, email and password inputs and a submit button.

Acceptance criteria:

- [ ] `GET /signup` on the home app returns `200` and contains the three inputs.
- [ ] Submitting a valid form calls FR-36 and shows "Check your email to activate your account."
- [ ] `USERNAME_TAKEN` and `EMAIL_TAKEN` show their messages next to the field; other errors show "Sign-up failed. Try again."

### FR-44 Login page

The home page `/login` has email and password inputs, a "Log in with Google" button (FR-42) and a submit button.

Acceptance criteria:

- [ ] `GET /login` returns `200` and contains the inputs and the buttons.
- [ ] On success the page navigates to `/`.
- [ ] `INVALID_CREDENTIALS` shows "Email or password is incorrect"; `ACCOUNT_NOT_ACTIVE` shows "Confirm your email first. Check your inbox for the activation link."; `ACCOUNT_BANNED` shows "This account cannot log in."

### FR-45 Activation page

The home page `/activate?token=…` calls FR-37 once when it opens.

Acceptance criteria:

- [ ] A valid token shows "Your account is active. You can log in now."
- [ ] An invalid token shows "This link is not valid or has expired."

### FR-46 Admin list users

`GET /api/v1/admin/users` returns all users to an administrator. The CMS page `/user` shows them, with a "new user" button and a click-to-edit row.

Acceptance criteria:

- [ ] Without an admin access token: `401` `UNAUTHORIZED` (the check is built by ADMIN-01).
- [ ] With an admin token: `200` with `data` as a list of `{ id, username, email, active, isBanned }` (no password).

### FR-47 Admin create user

`POST /api/v1/admin/users` creates a user with `username`, `email`, `password` and optional `active` (default `true`, UA-07).

Acceptance criteria:

- [ ] Valid body with an admin token: `201`, `data` as in FR-36 with the chosen `active` value.
- [ ] Invalid body: `400` `BAD_REQUEST`; duplicate: `409` `USERNAME_TAKEN` or `EMAIL_TAKEN`.
- [ ] CMS page `/user/new` submits this endpoint.

### FR-48 Admin edit user

`PATCH /api/v1/admin/users/:id` changes `username`, `email` or `active`.

Acceptance criteria:

- [ ] Valid change with an admin token: `200` with the updated user.
- [ ] Unknown id: `404` `NOT_FOUND`; invalid value: `400` `BAD_REQUEST`.
- [ ] CMS page `/user/:id/edit` loads and saves the user.

### FR-49 Admin ban user

The administrator bans or unbans a user with `PATCH /api/v1/admin/users/:id` and body `{ "isBanned": true | false }`. The CMS edit page has a ban button.

Acceptance criteria:

- [ ] `isBanned` is stored in `is_banned`; a banned user is refused by FR-39 and FR-40.
- [ ] The CMS edit page shows a "Ban user" button when the user is not banned, and "Unban user" when banned.

### FR-50 Profile change data

Pending profile changes are stored in table `profile_change`, one row per user at most (UA-15). The row holds the requested `username`, `email` and new password hash (each may be empty), a bcrypt hash of the confirm code, the number of wrong attempts, and `expires_at`.

Acceptance criteria:

- [ ] `prisma/schema.prisma` has model `ProfileChange` mapped to `profile_change`, with a unique `user_id` and a foreign key to `user` (cascade delete).
- [ ] A migration creates the table; the code is never stored in clear text.

### FR-51 View own profile

`GET /api/v1/users/me` returns the signed-in user. The home page `/profile` shows it.

Acceptance criteria:

- [ ] With a valid `user_access_token` cookie of an active, not banned user: `200`, `data: { id, username, email, active }`, no password.
- [ ] Without the cookie, or with an admin token: `401` `UNAUTHORIZED`.
- [ ] Banned or inactive account: `403` `ACCOUNT_BANNED` or `ACCOUNT_NOT_ACTIVE` (FR-40 rules).
- [ ] Home `/profile` shows the data; with no session it sends the visitor to `/login`.

### FR-52 Request a profile change

`PATCH /api/v1/users/me` with body `{ "username"?, "email"?, "password"? }` (at least one field) starts a change. A new password must be 8 to 200 characters (UA-03) and is stored only as a bcrypt hash until the code is confirmed (UA-20). No current password is asked (idea USER-07). A 6-digit code is sent to the **current** email and is valid for 15 minutes (UA-14).

Acceptance criteria:

- [ ] Valid body with a session: `202` `data: { expiresInSeconds: 900 }`; the mail is sent once to the current email with the code.
- [ ] The new values follow the rules of FR-35 and FR-36: `400` `BAD_REQUEST` when invalid, `409` `USERNAME_TAKEN` or `EMAIL_TAKEN` when another account uses them.
- [ ] A body that changes nothing returns `400` `BAD_REQUEST` and sends no mail.
- [ ] A new request replaces the pending change of the same user (UA-16).
- [ ] If the mail cannot be sent: `503` `SERVICE_UNAVAILABLE`, and no pending change is kept.

### FR-53 Confirm a profile change

`POST /api/v1/users/me/confirm` with body `{ "code" }` applies the pending change: the username, the email and the new password, whichever were requested.

Acceptance criteria:

- [ ] The correct, unexpired code: `200`, `data` as FR-51 with the new values; the pending row is deleted.
- [ ] Wrong or expired code, or no pending change: `400` `INVALID_CONFIRM_CODE`.
- [ ] After 5 wrong codes the pending change is deleted and the visitor must request a new one (UA-17): `400` `INVALID_CONFIRM_CODE`.
- [ ] A value taken by another account in the meantime: `409` `USERNAME_TAKEN` or `EMAIL_TAKEN`, and the pending change is deleted.
- [ ] The code is never written to logs or responses (NFR-10).

### FR-54 Profile edit page

The home page `/profile/edit` has a form for username, email and new password, then a step for the code from the mail.

Acceptance criteria:

- [ ] Submitting the form calls FR-52 and shows the code step with "We sent a code to your current email."
- [ ] Submitting the code calls FR-53; on success the page returns to `/profile` with the new values.
- [ ] Errors show the messages of their codes; `INVALID_CONFIRM_CODE` shows "The code is not valid or has expired."

### FR-55 Profile access rules

Every `/users/me` endpoint uses the user audience (UA-13) and the same account-state rules as FR-39 and FR-40.

Acceptance criteria:

- [ ] An admin token or a user token from another audience is refused with `401` `UNAUTHORIZED`.
- [ ] After an email change, the old refresh token no longer works, because FR-40 compares the email in the token (UA-18). The visitor signs in again.

### FR-67 Logout API

`POST /api/v1/users/logout` ends the user session in the browser: it clears `user_access_token` and `user_refresh_token`. It needs no body and no valid session (idea USER-07: "log out (icon)").

Acceptance criteria:

- [ ] `POST /api/v1/users/logout` returns `200` with `data: { loggedOut: true }` and two `Set-Cookie` headers that expire `user_access_token` and `user_refresh_token`.
- [ ] Without any cookie the request still returns `200`.
- [ ] After logout, `GET /api/v1/users/me` with the old access cookie is no longer sent by the browser, so the home app shows the signed-out state (FR-68).

### FR-68 Home header session controls

The home header shows a session control that depends on the session (idea USER-01 "login (when is not logged in)", USER-07 "profile (icon) and log out (icon) (when logged in)").

Acceptance criteria:

- [ ] Signed out: the header shows a "Log in" link to `/login`.
- [ ] Signed in: the header shows a profile icon link to `/profile` (labelled "Profile") and a log out icon button (labelled "Log out").
- [ ] Until the session check finishes, the header shows no session control.
- [ ] Clicking log out calls `POST /api/v1/users/logout`, then the header shows the signed-out state and the browser goes to `/`.
- [ ] If the logout request fails, the header shows "Could not log out. Try again." and the session control stays.

## 5. Non-functional requirements

### NFR-10 Email and external services

- SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`) and the Google client id (`GOOGLE_CLIENT_ID`) come only from `.env`, never from code.
- Emails and logs never contain a password, a password hash, or a token.
- Account checks (password, active, banned) happen on the server; the home app only displays the codes it receives.

Other requirements apply: NFR-08 (authentication security: bcrypt cost 12, httpOnly cookies, same-site lax, no enumeration through login messages, secrets from `.env`).

## 6. Functional design

### 6.1 Registration and activation flow

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor (home /signup)
    participant R as user.routes.ts
    participant C as UserController
    participant S as UserService
    participant Repo as PrismaUserRepository
    participant H as BcryptPasswordHasher
    participant T as ActivationTokenService
    participant M as Mailer (SMTP)
    participant DB as MySQL

    V->>R: POST /api/v1/users { username, email, password }
    R->>C: register(req, res, next)
    C->>C: validate body (zod)
    C->>S: register(input)
    S->>Repo: existsByUsername / existsByEmail
    Repo->>DB: SELECT user
    S->>H: hash(password)
    S->>Repo: create(user, active = false)
    Repo->>DB: INSERT user
    S->>T: signActivation(userId)
    S->>M: sendActivation(email, link)
    alt mail sent
        S-->>C: user
        C-->>V: 201 { id, username, email, active: false }
    else mail failed
        S->>Repo: delete(userId)
        S-->>C: throw AppError 503 SERVICE_UNAVAILABLE
        C-->>V: error envelope
    end
    Note over V,M: The visitor opens the link: home /activate?token=…
    V->>R: POST /api/v1/users/activate { token }
    R->>C: activate(req, res, next)
    C->>S: activate(token)
    S->>T: verifyActivation(token)
    S->>Repo: setActive(userId, true)
    S-->>C: { id, active: true }
    C-->>V: 200 { id, active: true }
```

### 6.2 Login flow

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor (home /login)
    participant R as user.routes.ts
    participant C as UserController
    participant S as UserService
    participant Repo as PrismaUserRepository
    participant H as BcryptPasswordHasher
    participant T as UserTokenService
    participant DB as MySQL

    V->>R: POST /api/v1/users/login { email, password }
    R->>C: login(req, res, next)
    C->>S: login(email, password)
    S->>Repo: findByEmail(email)
    Repo->>DB: SELECT user WHERE email = ?
    DB-->>Repo: row or null
    S->>H: compare(password, hash or dummy hash)
    alt password wrong or unknown email
        S-->>C: throw AppError 401 INVALID_CREDENTIALS
    else not active
        S-->>C: throw AppError 403 ACCOUNT_NOT_ACTIVE
    else banned
        S-->>C: throw AppError 403 ACCOUNT_BANNED
    else ok
        S->>T: signAccess(user), signRefresh(user)
        S-->>C: { user, tokens }
        C-->>V: 200 + Set-Cookie user_access_token, user_refresh_token
    end
```

### 6.3 API endpoints

Base path `/api/v1`. Public endpoints: registration, activation, login, refresh, Google login. Admin endpoints need an admin access token (ADMIN-01). All bodies and responses follow `functional-design.md` §4.

| Method | Path                | Request                                     | Success                                                                                   | Status codes                 | Error codes                                                                                          |
| ------ | ------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| POST   | `/users`            | `{ username, email, password }`             | `201` `data: { id, username, email, active }`                                             | 201, 400, 409, 503           | `BAD_REQUEST`, `USERNAME_TAKEN`, `EMAIL_TAKEN`, `SERVICE_UNAVAILABLE`                                |
| POST   | `/users/activate`   | `{ token }`                                 | `200` `data: { id, active }`                                                              | 200, 400                     | `BAD_REQUEST`, `INVALID_ACTIVATION_TOKEN`                                                            |
| POST   | `/users/login`      | `{ email, password }`                       | `200` `data: { id, username, email }` + cookies `user_access_token`, `user_refresh_token` | 200, 400, 401, 403           | `BAD_REQUEST`, `INVALID_CREDENTIALS`, `ACCOUNT_NOT_ACTIVE`, `ACCOUNT_BANNED`                         |
| POST   | `/users/refresh`    | cookie `user_refresh_token`                 | `200` `data: { id, username, email }` + cookie `user_access_token`                        | 200, 401, 403                | `INVALID_REFRESH_TOKEN`, `ACCOUNT_BANNED`, `ACCOUNT_NOT_ACTIVE`                                      |
| POST   | `/users/logout`     | none (clears the two user cookies)          | `200` `data: { loggedOut: true }`                                                         | 200                          | —                                                                                                    |
| POST   | `/users/google`     | `{ idToken }`                               | `200` as login, or `201` for a new account                                                | 200, 201, 400, 401, 403, 503 | `BAD_REQUEST`, `INVALID_GOOGLE_TOKEN`, `ACCOUNT_NOT_ACTIVE`, `ACCOUNT_BANNED`, `SERVICE_UNAVAILABLE` |
| GET    | `/admin/users`      | —                                           | `200` `data: [{ id, username, email, active, isBanned }]`                                 | 200, 401                     | `UNAUTHORIZED`                                                                                       |
| POST   | `/admin/users`      | `{ username, email, password, active? }`    | `201` `data` as in `POST /users`                                                          | 201, 400, 401, 409           | `BAD_REQUEST`, `UNAUTHORIZED`, `USERNAME_TAKEN`, `EMAIL_TAKEN`                                       |
| PATCH  | `/admin/users/:id`  | `{ username?, email?, active?, isBanned? }` | `200` `data` user                                                                         | 200, 400, 401, 404, 409      | `BAD_REQUEST`, `UNAUTHORIZED`, `NOT_FOUND`, `USERNAME_TAKEN`, `EMAIL_TAKEN`                          |
| GET    | `/users/me`         | cookie `user_access_token`                  | `200` `data: { id, username, email, active }`                                             | 200, 401, 403                | `UNAUTHORIZED`, `ACCOUNT_BANNED`, `ACCOUNT_NOT_ACTIVE`                                               |
| PATCH  | `/users/me`         | `{ username?, email?, password? }` (cookie) | `202` `data: { expiresInSeconds: 900 }`                                                   | 202, 400, 401, 403, 409, 503 | `BAD_REQUEST`, `UNAUTHORIZED`, `USERNAME_TAKEN`, `EMAIL_TAKEN`, `SERVICE_UNAVAILABLE`                |
| POST   | `/users/me/confirm` | `{ code }` (cookie)                         | `200` `data` as `GET /users/me`                                                           | 200, 400, 401, 403, 409      | `BAD_REQUEST`, `UNAUTHORIZED`, `INVALID_CONFIRM_CODE`, `USERNAME_TAKEN`, `EMAIL_TAKEN`               |

Example login success:

```json
{
  "success": true,
  "data": { "id": 7, "username": "lanpham", "email": "lan@example.com" }
}
```

Example activation error:

```json
{
  "success": false,
  "error": {
    "code": "INVALID_ACTIVATION_TOKEN",
    "message": "This link is not valid or has expired"
  }
}
```

### 6.4 Validation rules

- `username`: string, trimmed, 6 to 50 characters.
- `email`: string, trimmed, valid email format, at most 255 characters, lower-cased before lookup.
- `password`: string, 8 to 200 characters (UA-03). Login accepts any non-empty string.
- `token`, `idToken`: non-empty strings.

New error codes (added to `functional-design.md` §4.3): `USERNAME_TAKEN` (409), `EMAIL_TAKEN` (409), `INVALID_ACTIVATION_TOKEN` (400), `INVALID_CREDENTIALS` (401), `ACCOUNT_NOT_ACTIVE` (403), `ACCOUNT_BANNED` (403), `INVALID_REFRESH_TOKEN` (401), `INVALID_GOOGLE_TOKEN` (401), `UNAUTHORIZED` (401), `NOT_FOUND` (404), `INVALID_CONFIRM_CODE` (400). `BAD_REQUEST` is shared by all validation errors.

### 6.5 Data model

```prisma
model User {
  id        Int      @id @default(autoincrement())
  username  String   @unique @db.VarChar(50)
  email     String   @unique @db.VarChar(255)
  password  String   @db.VarChar(255)
  active    Boolean  @default(false)
  isBanned  Boolean  @default(false) @map("is_banned")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("user")
}
```

The unique indexes on `username` and `email` serve the login and the uniqueness checks.

### 6.5a Profile change data

```prisma
model ProfileChange {
  id          Int      @id @default(autoincrement())
  userId      Int      @unique @map("user_id")
  username    String?  @db.VarChar(50)
  email       String?  @db.VarChar(255)
  passwordHash String? @map("password_hash") @db.VarChar(255)
  codeHash    String   @map("code_hash") @db.VarChar(255)
  attempts    Int      @default(0)
  expiresAt   DateTime @map("expires_at")
  createdAt   DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("profile_change")
}
```

The `User` model gains the back relation `profileChange ProfileChange?`.

### 6.6 Layers and names

| Layer      | File                                                                                                                                                                                                      | Responsibility                                                                               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Route      | `src/routes/user.routes.ts`, `src/routes/admin-user.routes.ts`                                                                                                                                            | Declares the endpoints; admin routes use the admin auth middleware (ADMIN-01).               |
| Controller | `src/controllers/user.controller.ts`, `src/controllers/admin-user.controller.ts`                                                                                                                          | Validates bodies with zod, calls one service method, sets cookies, sends `ok()`/`created()`. |
| Service    | `src/services/user.service.ts`, `src/services/user-token.service.ts`, `src/services/mailer.service.ts`, `src/services/activation-token.service.ts`                                                        | Rules: uniqueness, hashing, activation, login state, ban. Depend on interfaces only.         |
| Repository | `src/repositories/user.repository.ts`                                                                                                                                                                     | `UserRepository` interface and `PrismaUserRepository`.                                       |
| Mailer     | `src/services/mailer.service.ts`                                                                                                                                                                          | `Mailer` interface and `NodemailerMailer` (SMTP).                                            |
| Cookies    | `src/utils/user-cookies.ts`                                                                                                                                                                               | Names `user_access_token`, `user_refresh_token`, and their options.                          |
| Google     | `src/services/google-token-verifier.ts`                                                                                                                                                                   | `GoogleTokenVerifier` interface and the `google-auth-library` implementation (US-34).        |
| Profile    | `src/services/profile.service.ts`, `src/repositories/profile-change.repository.ts`, `src/middlewares/require-user.middleware.ts`, `src/controllers/profile.controller.ts`, `src/routes/profile.routes.ts` | Own-profile rules (USER-07): code creation and hashing, attempts, the user guard.            |

## 7. Impact on existing specs

| Spec                        | Change                                                                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `product-requirements.md`   | Scope now includes user accounts; Visitor role (already added); FR-12 gains the "user" navigation item (FR-46 … FR-49); A-16 is superseded by ADMIN-01 and this feature. |
| `functional-design.md`      | API endpoints of §6.3 and error codes of §6.4 are added to §3 and §4.3 by the sync step.                                                                                 |
| `architecture.md`           | New env variables (§5); mailer and Google verifier in §2 and §4.                                                                                                         |
| `repository-structure.md`   | New files of §6.6.                                                                                                                                                       |
| `glossary.md`               | Terms: User account, Activation, Activation email, Ban, SMTP, Google login, Random password.                                                                             |
| `development-guidelines.md` | Nothing new in commands; SMTP setup note.                                                                                                                                |

New env variables:

| Variable                       | App         | Example                             | Required?             | Default                 |
| ------------------------------ | ----------- | ----------------------------------- | --------------------- | ----------------------- |
| `SMTP_HOST`                    | Backend API | `smtp.example.com`                  | Yes for registration  | —                       |
| `SMTP_PORT`                    | Backend API | `587`                               | No                    | `587`                   |
| `SMTP_USER`                    | Backend API | `sender@example.com`                | Yes for registration  | —                       |
| `SMTP_PASSWORD`                | Backend API | placeholder                         | Yes for registration  | —                       |
| `MAIL_FROM`                    | Backend API | `slow english <sender@example.com>` | Yes for registration  | —                       |
| `HOME_PUBLIC_URL`              | Backend API | `http://localhost:3000`             | No                    | `http://localhost:3000` |
| `JWT_ACTIVATION_SECRET`        | Backend API | random string, 32+ chars            | Yes                   | —                       |
| `JWT_ACTIVATION_TTL_SECONDS`   | Backend API | `86400`                             | No                    | `86400`                 |
| `GOOGLE_CLIENT_ID`             | Backend API | Google OAuth client id              | Only for Google login | —                       |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Home        | Google OAuth client id (public)     | Only for Google login | —                       |

## 8. Assumptions

| ID    | Assumption                                                                                                                                                                                                                                                                                                                            |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UA-01 | "email and password is saved in variable in .env" is read as the SMTP account (`SMTP_USER`, `SMTP_PASSWORD`).                                                                                                                                                                                                                         |
| UA-02 | Usernames are unique and 6 to 50 characters; the table column is `VARCHAR(50)`.                                                                                                                                                                                                                                                       |
| UA-03 | Passwords for registration are 8 to 200 characters. The idea gives no rule.                                                                                                                                                                                                                                                           |
| UA-04 | Activation uses a signed JWT (`type: "activation"`, own secret `JWT_ACTIVATION_SECRET`), not a database token. The table has no token column, as in the idea.                                                                                                                                                                         |
| UA-05 | USER-02 says "create API for admin to login". That is ADMIN-01 (`/api/v1/auth/login`, `admin` table) and is not repeated here.                                                                                                                                                                                                        |
| UA-06 | User login cookies are `user_access_token` and `user_refresh_token`, so they do not clash with the admin cookies `access_token` and `refresh_token` in the same browser.                                                                                                                                                              |
| UA-07 | Admin-created users are active by default; the admin can set `active` to `false`.                                                                                                                                                                                                                                                     |
| UA-08 | Admin endpoints live under `/api/v1/admin/users`, because `POST /api/v1/users` is public registration.                                                                                                                                                                                                                                |
| UA-09 | A failed activation email removes the new account and returns `503`, so no account is left that can never be activated.                                                                                                                                                                                                               |
| UA-10 | Google login creates an account with a generated username (`google` + 8 random characters, unique) and a random password that nobody knows.                                                                                                                                                                                           |
| UA-11 | Admin endpoints need the admin access token from ADMIN-01 (US-19). Until that exists, these endpoints cannot be used and their stories wait.                                                                                                                                                                                          |
| UA-12 | The home app stores no token in the browser; it relies on the httpOnly cookies, as NFR-07 requires.                                                                                                                                                                                                                                   |
| UA-13 | Every token carries an `aud` claim: `"admin"` for admin tokens (ADMIN-01) and `"user"` for user tokens. A token is refused by the other audience, so the same signing secret can be used without letting an admin token pass as a user token. Implemented by `JwtTokenService` (US-17).                                               |
| UA-14 | USER-07 edits the username, the email and the password (password added by the later USER-07 wording). "Not user current password" means the change asks for no current password; a change of password is not in the idea. The confirm code goes to the current email, valid for 15 minutes (900 seconds, a constant in the service).  |
| UA-15 | One pending profile change per user (`profile_change.user_id` is unique). The code is a random 6-digit number, stored as a bcrypt hash.                                                                                                                                                                                               |
| UA-16 | A new request for the same user replaces the pending change and its code.                                                                                                                                                                                                                                                             |
| UA-17 | Five wrong codes delete the pending change; the visitor must ask for a new code. The limit is per pending change, so a new request starts again.                                                                                                                                                                                      |
| UA-18 | After an email change the old refresh token fails (FR-40 compares the email). The access token stays valid until its short expiry; the visitor signs in again after it.                                                                                                                                                               |
| UA-19 | The profile endpoints read the `user_access_token` cookie and accept only the `user` audience (UA-13). Their guard is `requireUser`, which loads the account and applies the FR-39 state rules.                                                                                                                                       |
| UA-27 | Logout clears the two user cookies only. Refresh tokens are signed JWTs and are not stored, so a copied refresh token stays valid until it expires (7 days by default). Revocation needs a token store and is not in this release (OQ-14).                                                                                            |
| UA-28 | The header icons are a user icon for the profile link and a log-out icon for the log out button. The text labels stay in the markup for screen readers.                                                                                                                                                                               |
| UA-20 | The new password of USER-07 uses the rules of UA-03 (8 to 200 characters) and is kept only as a bcrypt hash in `profile_change` until the code is confirmed. Changing the password does not end existing sessions: there is no token revocation (OQ-14); the old access token ends at its expiry and the refresh token keeps working. |

## 9. Open Questions

| ID    | Question                                                                                                                                                                                    | Blocking? |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| OQ-11 | Which SMTP server should send the activation mail? Nothing is configured, so real sending cannot be verified; tests use a fake mailer.                                                      | No        |
| OQ-12 | Google login needs a Google OAuth client id (`GOOGLE_CLIENT_ID`) from a Google Cloud project. Who creates it, and is the origin `http://localhost:3000` registered? This blocks US-34 only. | No        |
| OQ-13 | The admin user pages and endpoints need the admin login (ADMIN-01: US-15 … US-19). US-15 is blocked while the backend holds the Prisma engine file (see backlog BOQ-12).                    | No        |
| OQ-14 | Answered: logout is in the idea (FR-67). Token revocation and password reset are not: logout only clears the cookies (UA-27), and password reset stays out of scope.                        | Yes       |
