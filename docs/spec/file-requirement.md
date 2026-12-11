# File Management — Requirement (FILE-01 … FILE-04)

> Source: ideas/file.idea.md · Updated: 2026-12-10

## 1. Overview and goals

An administrator uploads files in the CMS, lists them, opens a file to rename it and change its detail, and deletes it. Uploaded files are saved in `backend/public/file` and served publicly under `/file/<name>`. Images show a preview in the list.

Goals:

| ID  | Goal                                                                              |
| --- | --------------------------------------------------------------------------------- |
| G1  | An admin can upload a file with a name and detail through the CMS.                |
| G2  | An admin can see every file, with an icon for documents and a preview for images. |
| G3  | An admin can rename a file (its public URL follows the name) and edit its detail. |
| G4  | An admin can delete a file; the stored file is removed from disk.                 |

## 2. Scope

| In scope                                                                          | Out of scope                                                   |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Admin create, list, detail, edit name and detail, delete (FILE-01 … FILE-04)      | Folders, tags, search, sharing links with expiry               |
| Storage on disk in `backend/public/file`, served by the backend at `/file/<name>` | Cloud storage (S3 and similar), image resizing, virus scanning |
| CMS navigator item `file` and pages `/file`, `/file/new`, `/file/:id`             | Home app pages for files; end-user upload                      |
| Table `file` (name, detail, plus the fields needed to store and serve the file)   | Versioning of a file                                           |

## 3. Affected applications and roles

| Application | Role          | Responsibility                                                                                                                            |
| ----------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| backend     | Administrator | Upload, list, read, rename, delete through `/api/v1/admin/files` (requires admin token, ADMIN-01). Serves stored files at `/file/<name>`. |
| cms         | Administrator | Navigator item `file`, upload form, list, detail, rename, delete.                                                                         |
| home        | —             | Not affected.                                                                                                                             |

## 4. Functional requirements

### FR-57 Create file API

An admin uploads one file with `multipart/form-data`: field `file` (required), `name` (optional, defaults to the file name without extension), `detail` (optional, text).

Acceptance criteria:

- [ ] `POST /api/v1/admin/files` with an admin token and a valid file returns `201` and the file view (FR-57 shape, section 6.3).
- [ ] The file is written to the upload folder (`FILE_UPLOAD_DIR`, default `public/file`) under its slug and extension, for example `public/file/hinh-anh-bia.png`.
- [ ] A request without the `file` field returns `400` `BAD_REQUEST`.
- [ ] A file whose extension is not in the allowed list (section 8, UA-22) returns `400` `BAD_REQUEST` with message "File type is not allowed". Nothing is written.
- [ ] A file larger than `FILE_MAX_BYTES` returns `413` `FILE_TOO_LARGE`. Nothing is written.
- [ ] If the slug already belongs to another file, the request returns `409` `FILE_NAME_TAKEN` and nothing is written.
- [ ] Without an admin token the request returns `401` `UNAUTHORIZED`.

### FR-58 List files API

Acceptance criteria:

- [ ] `GET /api/v1/admin/files` returns `200` and every file, newest first, as an array of file views.
- [ ] Without an admin token the request returns `401` `UNAUTHORIZED`.

### FR-59 File detail API

Acceptance criteria:

- [ ] `GET /api/v1/admin/files/:id` returns `200` and the file view.
- [ ] An unknown id returns `404` `FILE_NOT_FOUND`.

### FR-60 Edit file name and detail API

`PATCH /api/v1/admin/files/:id` with JSON `{ "name"?, "detail"? }` (at least one field). A new name changes the slug, the stored file name on disk and the public URL.

Acceptance criteria:

- [ ] A changed name returns `200` with the new `name`, `slug` and `url`; the file on disk is renamed to the new slug.
- [ ] A name whose slug belongs to another file returns `409` `FILE_NAME_TAKEN`; nothing changes.
- [ ] A body with neither field returns `400` `BAD_REQUEST`.
- [ ] An empty name, or a name longer than 255 characters, returns `400` `BAD_REQUEST`.
- [ ] An unknown id returns `404` `FILE_NOT_FOUND`.

### FR-61 Delete file API

Acceptance criteria:

- [ ] `DELETE /api/v1/admin/files/:id` removes the row and the stored file, and returns `200` with `data: { id }`.
- [ ] An unknown id returns `404` `FILE_NOT_FOUND`.
- [ ] If the stored file is already missing on disk, the delete still succeeds.

### FR-62 Public access to stored files

Acceptance criteria:

- [ ] `GET /file/<slug>.<ext>` on the backend returns the stored bytes without a token, with the stored MIME type.
- [ ] The response sends `X-Content-Type-Options: nosniff`.
- [ ] An unknown path returns `404`.

### FR-63 CMS navigator item

Acceptance criteria:

- [ ] The CMS navigator has an item labelled `file` linking to `/file`, after `user`.
- [ ] The header title on `/file`, `/file/new` and `/file/<id>` is `file`.

### FR-64 CMS upload page

The page `/file/new` has a file input, a name input (optional) and a detail textarea (optional), and an upload button.

Acceptance criteria:

- [ ] Choosing a file fills the name input with the file name without extension, unless the admin has typed a name.
- [ ] A successful upload navigates to `/file/<id>` of the new file.
- [ ] `FILE_NAME_TAKEN`, `FILE_TOO_LARGE` and `BAD_REQUEST` show their messages in the form; raw bodies are never shown.
- [ ] The upload button is disabled while the request is pending and shows "Uploading…".

### FR-65 CMS list page

The page `/file` lists every file. Each item shows the name, the extension and the size; a document shows a generic file icon; an image (`png`, `jpg`, `jpeg`, `gif`, `webp`) shows a preview of its `url`. A link opens the detail page. A `New file` button goes to `/file/new`.

Acceptance criteria:

- [ ] The list shows one item per file from `GET /api/v1/admin/files`.
- [ ] Each item links to `/file/<id>`.
- [ ] An empty list shows "No files yet".
- [ ] A request error shows an error message and not the raw body.

### FR-66 CMS file detail page

The page `/file/:id` has:

- a **name** input, editable;
- a **URL** input, disabled, that shows `/file/<slug>.<ext>`. While the admin types a name, it follows the name using the same slug rule as the backend (UA-21). It shows the saved URL after a save;
- a **detail** textarea;
- a **Save** button (sends `PATCH` with the changed fields) and a **Delete** button (`DELETE`, with a confirmation step before the request).

Acceptance criteria:

- [ ] The URL input is disabled and never accepts typing.
- [ ] Typing in the name input updates the URL input at once.
- [ ] Save sends only the changed fields; `FILE_NAME_TAKEN` is shown under the name input.
- [ ] Delete asks for confirmation; after confirming, the browser returns to `/file`.
- [ ] An unknown id shows "File not found".

### FR-69 CMS upload page: drop zone and preview

On `/file/new` the file is chosen by dropping it on a drop zone or by clicking the zone, which opens the file picker. After a file is chosen, the page shows a preview: the image itself for `png`, `jpg`, `jpeg`, `gif` and `webp`; for any other type, the generic file icon with the name and the size. The name input and the upload button work as in FR-64.

Acceptance criteria:

- [ ] Dropping a file on the zone chooses it, exactly as picking it does (the name input is filled the same way).
- [ ] Clicking the zone opens the file picker.
- [ ] An image file shows its preview; any other file shows the file icon, its name and its size.
- [ ] A type that the API refuses shows the API message under the zone; no raw body is shown.

### FR-70 CMS file detail page: preview

The page `/file/:id` shows the preview rules of FR-69 for the stored file: the image for image types, otherwise the file icon with the name and the size. The preview uses the saved `url`.

Acceptance criteria:

- [ ] An image file shows the image from its `url`.
- [ ] Any other file shows the file icon and its size.

### FR-71 Replace file content API

`PUT /api/v1/admin/files/:id/content` replaces the stored bytes of one file with an uploaded file (idea FILE-03: "drop button to upload another file"). The request is multipart with the field `file`, like the upload (FR-57). The file keeps its `id`, `name` and `detail`. Its `slug`, `extension`, `mimeType` and `sizeBytes` take the new values (UA-29, UA-30).

Acceptance criteria:

- [ ] `PUT /api/v1/admin/files/:id/content` with the admin cookie and a multipart `file` returns `200` with the file view; `id`, `name` and `detail` are unchanged; `sizeBytes`, `mimeType` and `extension` are the new file's.
- [ ] The public URL `/file/<slug>.<new extension>` serves the new bytes; when the extension changed, the old URL returns `404`.
- [ ] An unknown id returns `404` `FILE_NOT_FOUND`; a missing `file` field or a type that is not allowed returns `400` `BAD_REQUEST`; a file over `FILE_MAX_BYTES` returns `413` `FILE_TOO_LARGE`; no token returns `401`.
- [ ] If saving the new row fails, the previous bytes are back under the old stored name, so the file is never lost.

### FR-72 CMS file detail page: replace the file

The page `/file/:id` has a drop zone for another file: dropping a file on it, or clicking it and choosing a file, uploads it through FR-71. After a successful replace, the page shows the new preview, size and URL.

Acceptance criteria:

- [ ] Choosing a file on the zone calls `PUT /api/v1/admin/files/:id/content` and shows "Uploading…" while it runs.
- [ ] After success the preview, the size and the URL input show the new file; the name and detail are unchanged.
- [ ] An error from the API is shown on the page; raw bodies are never shown.

## 5. Non-functional requirements

No new NFRs. Existing rules apply: NFR-08 (authentication and secrets) and the response format in `functional-design.md` §4.

## 6. Functional design

### 6.1 Processing flow (upload)

```mermaid
sequenceDiagram
  participant C as CMS
  participant R as admin-file.routes
  participant K as AdminFileController
  participant S as FileService
  participant P as FileRepository
  participant D as Disk (public/file)
  participant DB as MySQL (file)
  C->>R: POST /api/v1/admin/files (multipart)
  R->>R: requireAdmin, multer (memory, FILE_MAX_BYTES)
  R->>K: upload(req, res)
  K->>S: create({ buffer, originalName, mimeType, name?, detail? })
  S->>S: check extension, derive slug
  S->>P: findBySlug(slug)
  S->>D: write slug.ext
  S->>P: create(row)
  P->>DB: INSERT file
  S-->>K: FileView
  K-->>C: 201 ApiResponse
```

### 6.2 Processing flow (rename)

```mermaid
sequenceDiagram
  participant C as CMS
  participant K as AdminFileController
  participant S as FileService
  participant P as FileRepository
  participant D as Disk
  C->>K: PATCH /api/v1/admin/files/:id { name }
  K->>S: update(id, changes)
  S->>P: findById(id)
  S->>P: findBySlug(newSlug)
  S->>D: rename old.ext to new.ext
  S->>P: update(id, { name, slug })
  S-->>K: FileView
  K-->>C: 200 ApiResponse
```

### 6.3 API endpoints

Base path `/api/v1`. All admin endpoints need the admin access token (ADMIN-01). File view:

```json
{
  "id": 1,
  "name": "Hình ảnh bìa",
  "slug": "hinh-anh-bia",
  "extension": "png",
  "mimeType": "image/png",
  "sizeBytes": 20480,
  "detail": null,
  "url": "/file/hinh-anh-bia.png",
  "isImage": true,
  "createdAt": "2026-12-10T08:00:00.000Z",
  "updatedAt": "2026-12-10T08:00:00.000Z"
}
```

| Method | Path                       | Request                                                              | Success                  | Status codes            | Error codes                                                        |
| ------ | -------------------------- | -------------------------------------------------------------------- | ------------------------ | ----------------------- | ------------------------------------------------------------------ |
| POST   | `/admin/files`             | multipart: `file` (required), `name?`, `detail?`                     | `201` `data` file view   | 201, 400, 401, 409, 413 | `BAD_REQUEST`, `UNAUTHORIZED`, `FILE_NAME_TAKEN`, `FILE_TOO_LARGE` |
| GET    | `/admin/files`             | —                                                                    | `200` `data` file view[] | 200, 401                | `UNAUTHORIZED`                                                     |
| GET    | `/admin/files/:id`         | —                                                                    | `200` `data` file view   | 200, 401, 404           | `UNAUTHORIZED`, `FILE_NOT_FOUND`                                   |
| PATCH  | `/admin/files/:id`         | JSON `{ name?, detail? }` (at least one)                             | `200` `data` file view   | 200, 400, 401, 404, 409 | `BAD_REQUEST`, `UNAUTHORIZED`, `FILE_NOT_FOUND`, `FILE_NAME_TAKEN` |
| PUT    | `/admin/files/:id/content` | multipart: `file` (required); the file keeps its id, name and detail | `200` `data` file view   | 200, 400, 401, 404, 413 | `BAD_REQUEST`, `UNAUTHORIZED`, `FILE_NOT_FOUND`, `FILE_TOO_LARGE`  |
| DELETE | `/admin/files/:id`         | —                                                                    | `200` `data: { id }`     | 200, 401, 404           | `UNAUTHORIZED`, `FILE_NOT_FOUND`                                   |
| GET    | `/file/:name`              | — (public, no token)                                                 | `200` the file bytes     | 200, 404                | —                                                                  |

### 6.4 Validation rules

| Field    | Rule                                                                            |
| -------- | ------------------------------------------------------------------------------- |
| `file`   | Required; extension in the allowed list (UA-22); size at most `FILE_MAX_BYTES`. |
| `name`   | Trimmed, 1 to 255 characters. Default: original file name without extension.    |
| `detail` | Optional text, up to 2000 characters; an empty value stores `null`.             |
| slug     | Derived from `name` by UA-21. Unique across the table.                          |

### 6.5 Data model

```prisma
model StoredFile {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(255)
  slug      String   @unique @db.VarChar(255)
  extension String   @db.VarChar(10)
  mimeType  String   @map("mime_type") @db.VarChar(100)
  sizeBytes Int      @map("size_bytes")
  detail    String?  @db.Text
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("file")
}
```

### 6.6 Layers and names

| Layer      | Location                                   | Responsibility                                                             |
| ---------- | ------------------------------------------ | -------------------------------------------------------------------------- |
| Route      | `src/routes/admin-file.routes.ts`          | Declares endpoints, `requireAdmin`, multer upload middleware.              |
| Controller | `src/controllers/admin-file.controller.ts` | Reads the request, validates it with zod, returns `ApiResponse`.           |
| Service    | `src/services/file.service.ts`             | Rules: extension, slug, uniqueness, size; uses the repository and storage. |
| Storage    | `src/services/file-storage.ts`             | Disk access behind the `FileStorage` interface: write, rename, remove.     |
| Repository | `src/repositories/file.repository.ts`      | `FileRepository` interface and `PrismaFileRepository`.                     |
| Static     | `src/app.ts` (`express.static` on `/file`) | Serves stored files publicly (FR-62).                                      |
| Container  | `src/container.ts`                         | Wires the storage, repository, service and controller.                     |

## 7. Impact on existing specs

| Spec                      | Change                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `functional-design.md`    | File endpoints in the API table, the error codes `FILE_NOT_FOUND`, `FILE_NAME_TAKEN`, `FILE_TOO_LARGE`, and the public `/file/:name` route. |
| `architecture.md`         | New env variables `FILE_UPLOAD_DIR` and `FILE_MAX_BYTES`; new dependency `multer`; new storage folder `backend/public/file`.                |
| `repository-structure.md` | New folder `backend/public/file/` (uploaded files, git-ignored) and the new backend and CMS files.                                          |
| `glossary.md`             | Terms: stored file, slug, public URL, upload folder.                                                                                        |
| `product-requirements.md` | Feature specs list links to this file.                                                                                                      |
| `backend/README.md`       | Endpoints, env variables and the upload folder.                                                                                             |

## 8. Assumptions

| ID    | Assumption                                                                                                                                                                                                                                                                                                                                    |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UA-20 | Uploaded files are public: anyone with the URL can read them. The idea says "save file in /public/file", so no access check applies to `/file/:name`.                                                                                                                                                                                         |
| UA-21 | Slug rule: strip accents (Unicode NFD), lowercase, replace every run of characters other than `a-z0-9` with `-`, trim `-` from both ends, cut to 100 characters. An empty result becomes `file`. Duplicates get `FILE_NAME_TAKEN`; no automatic suffix.                                                                                       |
| UA-22 | Allowed extensions: `png jpg jpeg gif webp pdf txt md csv doc docx xls xlsx ppt pptx zip mp3`. SVG is excluded because it can run scripts when opened from the site. Audio (`mp3`) is listed with a music note instead of a document icon (FR-65, FR-69, FR-70); the size limit stays at FILE_MAX_BYTES (10 MB). Added on request 2026-12-10. |
| UA-23 | The idea says the table has `name` and `detail`. The table also stores `slug`, `extension`, `mimeType` and `sizeBytes`, because the stored file and its URL need them. Those are system columns, set by the server.                                                                                                                           |
| UA-24 | `FILE_MAX_BYTES` defaults to 10485760 (10 MB). Files are held in memory during upload, so this limit also bounds memory use.                                                                                                                                                                                                                  |
| UA-25 | Renaming a file renames the stored file on disk, so the public URL always follows the name (idea: the URL input "automatically update follow name"). Old URLs stop working after a rename.                                                                                                                                                    |
| UA-26 | Delete is permanent: the row and the stored file are removed. There is no trash.                                                                                                                                                                                                                                                              |
| UA-29 | Replacing a file (FR-71) keeps its `id`, `name` and `detail`. The slug does not change, so the stored name only changes when the extension changes. The new bytes are written first; if the row cannot be saved, the previous bytes are written back.                                                                                         |
| UA-30 | Replacing uses its own endpoint (`PUT …/content`) instead of PATCH, because it carries a file in multipart, like the upload.                                                                                                                                                                                                                  |

## 9. Open Questions

| ID    | Question                                                                                                                          | Blocks design? |
| ----- | --------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| OQ-16 | Should the list page show a file's detail text too, or only name, icon or image and size?                                         | No             |
| OQ-17 | Is the allowed-extension list (UA-22) right for your files, or should other types be accepted?                                    | No             |
| OQ-18 | After a replace with another extension, should the old URL keep serving the old bytes? Default: no, the same as a rename (UA-25). | No             |
