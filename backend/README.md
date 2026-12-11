# Backend API

RESTful API built with Node.js, Express, TypeScript and MySQL (through Prisma).

## Quick start

```bash
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
# edit .env: set DATABASE_URL to your MySQL connection string
npm install
npm run db:generate
npm run dev                   # http://localhost:4000
```

Check it:

```bash
curl http://localhost:4000/
curl http://localhost:4000/api/v1/health
```

## Create the first admin

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`, then run:

```bash
npm run db:seed
```

The seed creates one admin with a bcrypt hash of the password. Running it again changes nothing. Without the two variables it exits with code 1 and names them.

## Endpoints

| Method | Path                                    | Purpose                                                                                                                                                     |
| ------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/`                                     | API information                                                                                                                                             |
| GET    | `/api/v1/health`                        | Health check (503 when the database is down)                                                                                                                |
| POST   | `/api/v1/auth/login`                    | Admin sign-in; sets `access_token` and `refresh_token` cookies                                                                                              |
| POST   | `/api/v1/auth/refresh`                  | Renews the admin access cookie from `refresh_token`                                                                                                         |
| POST   | `/api/v1/users`                         | Registration; sends the activation email (needs SMTP)                                                                                                       |
| POST   | `/api/v1/users/activate`                | Activates an account from the emailed token                                                                                                                 |
| POST   | `/api/v1/users/login`                   | User sign-in; sets `user_access_token` and `user_refresh_token` cookies                                                                                     |
| POST   | `/api/v1/users/refresh`                 | Renews the user access cookie                                                                                                                               |
| POST   | `/api/v1/users/google`                  | Google login with an ID token; creates an inactive account if the email is new                                                                              |
| POST   | `/api/v1/users/logout`                  | Clears the two user cookies; needs no session (FR-67)                                                                                                       |
| GET    | `/api/v1/users/me`                      | Own profile (needs the user cookie)                                                                                                                         |
| PATCH  | `/api/v1/users/me`                      | Starts a change of username, email or password; the code goes to the current email                                                                          |
| POST   | `/api/v1/users/me/confirm`              | Applies the change with the 6-digit code                                                                                                                    |
| POST   | `/api/v1/admin/files`                   | Admin upload: multipart `file`, optional `name` and `detail`; needs the admin cookie                                                                        |
| GET    | `/api/v1/admin/files`                   | Admin list of files, newest first                                                                                                                           |
| GET    | `/api/v1/admin/files/:id`               | Admin file detail                                                                                                                                           |
| PATCH  | `/api/v1/admin/files/:id`               | Admin rename (`name`) and detail (`detail`); the public URL follows the name                                                                                |
| PUT    | `/api/v1/admin/files/:id/content`       | Admin replace of the stored file: multipart `file`; id, name and detail stay (FR-71)                                                                        |
| DELETE | `/api/v1/admin/files/:id`               | Admin delete: removes the row and the stored file                                                                                                           |
| GET    | `/api/v1/admin/dictations`              | Admin list of dictations, newest first (DICTATION-02)                                                                                                       |
| GET    | `/api/v1/admin/dictations/:id`          | Admin dictation by id; `404` `DICTATION_NOT_FOUND` when missing (DICTATION-02)                                                                              |
| PATCH  | `/api/v1/admin/dictations/:id`          | Admin changes the `name` and/or `subtitle`; `409` `DICTATION_NAME_TAKEN` for a used name (DICTATION-03)                                                     |
| POST   | `/api/v1/admin/dictations`              | Admin create dictation: multipart `file` (mp3 or mp4, up to `DICTATION_MAX_BYTES`), optional `name`; the subtitle comes from Gemini; needs the admin cookie |
| POST   | `/api/v1/admin/dictations/from-youtube` | Admin create dictation from one YouTube link (JSON `url`, optional `name`); the audio comes from `yt-dlp`; needs the admin cookie                           |
| GET    | `/api/v1/dictations`                    | Public list of saved dictations, newest first (no token)                                                                                                    |
| GET    | `/api/v1/dictations/:slug`              | Public saved dictation with its subtitle (no token)                                                                                                         |
| POST   | `/api/v1/dictations/preview/file`       | Public subtitle for an mp3 or mp4, nothing stored (no token)                                                                                                |
| POST   | `/api/v1/dictations/preview/youtube`    | Public subtitle for a YouTube link, nothing stored (no token)                                                                                               |
| GET    | `/api/v1/dictations/preview/audio/:id`  | Audio of a YouTube preview, kept in memory for `PREVIEW_AUDIO_TTL_SECONDS` (no token, Range supported)                                                      |
| POST   | `/api/v1/admin/blogs`                   | Admin create blog post (JSON `name`, `detail`, optional `category`, `keyword`, `description`, `imageUrl`, `dictationId`); `409` `BLOG_NAME_TAKEN`; needs the admin cookie |
| POST   | `/api/v1/admin/blogs/images`            | Admin upload of one blog image (multipart `file`, JPEG, PNG, GIF or WebP, up to `BLOG_IMAGE_MAX_BYTES`); answers `{ url }`; needs the admin cookie |
| GET    | `/api/v1/admin/blogs`                   | Admin list of blog posts, newest first (BLOG-02)                                                                                                    |
| GET    | `/api/v1/admin/blogs/:id`               | Admin blog post by id; `404` `BLOG_NOT_FOUND` when missing (BLOG-03)                                                                              |
| PATCH  | `/api/v1/admin/blogs/:id`               | Admin changes a post (JSON, same fields as create; the slug stays); `404` `BLOG_NOT_FOUND` (BLOG-03)                                             |
| DELETE | `/api/v1/admin/blogs/:id`               | Admin deletes a post; its image files stay; `404` `BLOG_NOT_FOUND` (BLOG-04)                                                                       |
| GET    | `/file/:name`                           | Public: a stored file, no token needed                                                                                                                      |

Full contracts: [`../docs/spec/admin-requirement.md`](../docs/spec/admin-requirement.md) and [`../docs/spec/user-requirement.md`](../docs/spec/user-requirement.md).

Registration needs the SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`). Without them it answers 503 and removes the new account. Login with Google needs `GOOGLE_CLIENT_ID`.

## File uploads

Admin uploads are saved in `FILE_UPLOAD_DIR` (default `public/file`, relative to `backend/`) and served at `/file/<name>`. The name is the slug of the file name (`Hình ảnh.png` → `/file/hinh-anh.png`). `FILE_MAX_BYTES` sets the largest file (default 10485760, 10 MB). Allowed extensions: png, jpg, jpeg, gif, webp, pdf, txt, md, csv, doc, docx, xls, xlsx, ppt, pptx, zip. SVG is refused.

## Dictations

An admin creates a dictation with `POST /api/v1/admin/dictations`, or from a YouTube link with `POST /api/v1/admin/dictations/from-youtube` (JSON `url`, optional `name`; the audio is downloaded with `yt-dlp`, `YT_DLP_PATH`, default `yt-dlp`, UA-65), lists them with `GET /api/v1/admin/dictations` reads one with `GET /api/v1/admin/dictations/:id`, changes its name and subtitle with `PATCH /api/v1/admin/dictations/:id` (the file and the slug stay the same), and deletes it with `DELETE /api/v1/admin/dictations/:id`, which removes the row and its mp3 file. The mp3 goes to the Gemini API (default model `gemini-3.5-transcribe`), which returns the subtitle as WebVTT with timestamps, one cue per sentence. Long audio is cut into 10-minute pieces with ffmpeg (`FFMPEG_PATH`, default `ffmpeg`) before it is sent (UA-64). The mp3 is stored in `FILE_UPLOAD_DIR/dictation/<slug>.mp3` and served at `/file/dictation/<slug>.mp3`. Set `GEMINI_API_KEY` in `.env`; without it the endpoint answers 503. `GEMINI_TRANSCRIBE_MODEL` sets the model (default `gemini-3.5-transcribe`). A request may take up to 180 seconds.

## Blog

An admin creates a blog post with `POST /api/v1/admin/blogs` (JSON). The post has a unique slug made from `name` (409 `BLOG_NAME_TAKEN` when it is used), an optional linked dictation (`dictationId`, 404 `DICTATION_NOT_FOUND` when missing) and a body of HTML. An image for the post or for the body is uploaded with `POST /api/v1/admin/blogs/images`; it is checked by its first bytes (JPEG, PNG, GIF, WebP) and stored in `FILE_UPLOAD_DIR/blog/`, served at `/file/blog/<name>`. `BLOG_IMAGE_MAX_BYTES` sets the size limit (default 5 MB). The list, one post, change and delete are at `/api/v1/admin/blogs` and `/api/v1/admin/blogs/:id`. Details are in `docs/spec/blog-requirement.md`.

## Scripts

| Script                                    | Purpose                                                        |
| ----------------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                             | Development server with reload                                 |
| `npm run build` / `npm start`             | Compile to `dist/` and run it                                  |
| `npm run typecheck`                       | TypeScript check (src and tests)                               |
| `npm run lint`                            | ESLint                                                         |
| `npm run format` / `npm run format:check` | Prettier                                                       |
| `npm test` / `npm run test:watch`         | Vitest                                                         |
| `npm run db:generate`                     | Generate the Prisma client                                     |
| `npm run db:migrate`                      | Apply Prisma migrations                                        |
| `npm run db:studio`                       | Prisma Studio                                                  |
| `npm run db:seed`                         | Create the first admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` |

## Documentation

- Specification: [`../docs/spec/`](../docs/spec/)
- Development guidelines (setup, layer rules, REST conventions, review checklist): [`../docs/spec/development-guidelines.md`](../docs/spec/development-guidelines.md)
- Backlog: [`../docs/backlog/backlog.md`](../docs/backlog/backlog.md)
