# Blog — Requirement (BLOG-01)

> Source: `ideas/blog.idea.md` (BLOG-01 create, BLOG-02 view, BLOG-03 edit, BLOG-04 delete) · Updated: 2026-12-11

## 1. Overview and goals

An admin writes a blog post in the CMS. The post has a title, a short category, keyword and description, an optional cover image, an optional linked dictation, and a rich-text body. The body is written in a rich-text box with headings, bold, italic, underline, links and images. Images can be dropped into the box.

| Goal | Description |
| ---- | ----------- |
| G1   | An admin creates a blog post with a title, a body and its metadata (BLOG-01). |
| G2   | The admin writes the body with headings, bold, italic, underline, links and images (BLOG-01). |
| G3   | The admin links a dictation to the post, either an existing one or one created on the spot (BLOG-01). |
| G4   | The admin sees the list of posts and opens one to read it (BLOG-02). |
| G5   | The admin changes a post, or deletes it (BLOG-03, BLOG-04). |

## 2. Scope

**In scope**

- Backend: the `blog` table, the create API, and the image upload API used by the rich-text box.
- CMS: a `blog` item in the navigator and the create page `/blog/new` with the rich-text box.

**Out of scope**

- Created in BLOG-01: the create page and its API.
- Added with BLOG-02 to BLOG-04: the list of posts, the edit page with the same form, and delete (FR-104 to FR-110).
- Showing blog posts on the home site.
- Public blog endpoints. The post is stored; nothing public reads it yet.
- Changing a post's slug or restoring a deleted post.

## 3. Affected applications and roles

| Application | Role   | Change |
| ----------- | ------ | ------ |
| backend     | admin  | Blog create, list, detail, update and delete APIs; image upload API; `blog` table |
| cms         | admin  | Navigator item `blog`, list `/blog`, create page `/blog/new`, edit page `/blog/[id]`, delete, rich-text box |
| home        | —      | None |

## 4. Functional requirements

### FR-100 Create blog API

`POST /api/v1/admin/blogs` creates a blog post. It needs an admin token (ADMIN-01). The body is JSON:

| Field         | Type            | Rules |
| ------------- | --------------- | ----- |
| `name`        | string          | Required. Trimmed, 1 to 255 characters. |
| `detail`      | string          | Required. The body as HTML from the rich-text box. Trimmed, 1 to 200 000 characters. |
| `category`    | string \| null  | Optional. Trimmed, up to 100 characters. |
| `keyword`     | string \| null  | Optional. Trimmed, up to 255 characters. |
| `description` | string \| null  | Optional. Trimmed, up to 500 characters. |
| `imageUrl`    | string \| null  | Optional. The URL returned by FR-101, up to 500 characters. |
| `dictationId` | number \| null  | Optional. The id of an existing dictation. |

The slug is made from `name` the same way as for dictations (`slugify`). Two posts cannot share a slug (UA-74). The response is 201 with the post:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "string",
    "slug": "string",
    "detail": "<h1>…</h1>",
    "category": "string | null",
    "keyword": "string | null",
    "description": "string | null",
    "imageUrl": "/file/blog/….jpg | null",
    "dictation": { "id": 1, "name": "string", "fileUrl": "/file/dictation/….mp3" } | null,
    "createdAt": "ISO-8601",
    "updatedAt": "ISO-8601"
  }
}
```

Acceptance criteria:

- [ ] A valid body returns 201 with the post; the slug is the slugified name.
- [ ] A missing or blank `name` or `detail` returns 400 `BAD_REQUEST`.
- [ ] A `name` whose slug is already used returns 409 `BLOG_NAME_TAKEN`.
- [ ] A `dictationId` that does not exist returns 404 `DICTATION_NOT_FOUND`.
- [ ] Without an admin token the request returns 401 `UNAUTHORIZED`.

### FR-101 Blog image upload API

`POST /api/v1/admin/blogs/images` stores one image for a blog post and returns its URL. It needs an admin token. The request is multipart with the field `file`. The file must be a JPEG, PNG, GIF or WebP image (UA-75), no larger than `BLOG_IMAGE_MAX_BYTES`. The file is stored in `backend/public/file/blog/` under a new random name, and is served at `/file/blog/<name>` by the existing static route. The response is 201 with `{ "url": "/file/blog/<name>" }`.

Acceptance criteria:

- [ ] A JPEG, PNG, GIF or WebP file returns 201 with `url`; the file is served at that URL.
- [ ] A file that is not an image returns 400 `BAD_REQUEST`.
- [ ] A file larger than `BLOG_IMAGE_MAX_BYTES` returns 413 `FILE_TOO_LARGE`.
- [ ] A missing `file` field returns 400 `BAD_REQUEST`.

### FR-102 CMS blog navigator item and create page

The CMS navigator has an item `blog` (BLOG-01). It links to `/blog/new`. The page `/blog/new` has:

- a **Title** field (`name`), and fields for **Category**, **Keyword** and **Description**;
- an **image** box that accepts a click or a drop of one image; the image is uploaded with FR-101 and its URL is kept in `imageUrl`;
- a **Dictation** select that lists the saved dictations from `GET /api/v1/admin/dictations`, with an empty choice (no dictation);
- an input file **Create a dictation from a file** that creates a dictation with `POST /api/v1/admin/dictations` (DICTATION-01) and selects the returned id;
- the rich-text box of FR-103;
- a **Save** button that calls FR-100 and then shows the saved title.

Acceptance criteria:

- [ ] The navigator item `blog` links to `/blog/new`.
- [ ] A click or drop of an image uploads it and shows the picture in the image box.
- [ ] The dictation select lists the saved dictations and an empty choice; a file creates a dictation and selects it.
- [ ] **Save** sends the fields and the body, and shows an error message from the API when it fails.

### FR-103 CMS rich-text box

The body is written in a `contenteditable` box with a toolbar. The toolbar has:

- **h1**, **h2**, **h3**, **h4**, **h5**: the current block becomes that heading;
- **B**, **I**, **U**: bold, italic and underline of the selection;
- **URL**: asks for a link address and links the selected text;
- **IMG**: asks for an image address and inserts the image at the cursor.

Dropping an image file on the box uploads it with FR-101 and inserts the picture at the drop point. Pasted content is inserted as plain text, so the body holds only what the toolbar makes. The HTML of the box is the `detail` sent in FR-100.

Acceptance criteria:

- [ ] Each heading button changes the current block to that heading.
- [ ] B, I and U toggle the style of the selected text.
- [ ] URL links the selected text to the address entered; IMG inserts an image at the cursor.
- [ ] Dropping an image uploads it and inserts it at the drop point.
- [ ] Pasting inserts plain text only.

### FR-104 List blog API

`GET /api/v1/admin/blogs` returns every blog post, newest first (BLOG-02). It needs an admin token. The response is 200 with an array of the post views of FR-100.

Acceptance criteria:

- [ ] The list has every post, newest first, with the fields of FR-100.
- [ ] With no post the list is an empty array.
- [ ] Without an admin token the request returns 401 `UNAUTHORIZED`.

### FR-105 Blog detail API

`GET /api/v1/admin/blogs/:id` returns one post (BLOG-03). It needs an admin token. The response is 200 with the post view of FR-100. An id that does not exist returns 404 `BLOG_NOT_FOUND`.

Acceptance criteria:

- [ ] A saved id returns 200 with the post.
- [ ] An unknown id returns 404 `BLOG_NOT_FOUND`.

### FR-106 Update blog API

`PATCH /api/v1/admin/blogs/:id` changes a post (BLOG-03). The body has the same fields and rules as FR-100. The slug does not change when the name changes (UA-80). The response is 200 with the updated post.

Acceptance criteria:

- [ ] A valid body returns 200 with the updated fields; the slug is unchanged.
- [ ] An unknown id returns 404 `BLOG_NOT_FOUND`; an unknown `dictationId` returns 404 `DICTATION_NOT_FOUND`.
- [ ] A blank `name` or `detail` returns 400 `BAD_REQUEST`.

### FR-107 Delete blog API

`DELETE /api/v1/admin/blogs/:id` removes a post (BLOG-04). It needs an admin token. The row is removed; the image files stay (UA-82). The response is 200 with `{ "id": <id> }`. An unknown id returns 404 `BLOG_NOT_FOUND`.

Acceptance criteria:

- [ ] A saved id returns 200 and the post is no longer listed or readable.
- [ ] An unknown id returns 404 `BLOG_NOT_FOUND`.

### FR-108 CMS blog list page

The navigator item `blog` links to `/blog`, the list of posts (BLOG-02). Each row shows the title, the category and the last update, and links to `/blog/<id>`. A **New blog post** link goes to `/blog/new`. An empty list shows "No blog posts yet.".

Acceptance criteria:

- [ ] The list shows every post from FR-104, newest first; a click on a row opens `/blog/<id>`.
- [ ] The **New blog post** link opens `/blog/new`.
- [ ] A failed load shows the API message.

### FR-109 CMS blog edit page

`/blog/<id>` shows the form of FR-102 and FR-103 filled with the saved post (BLOG-03). Save sends FR-106. A saved change shows a message. An unknown id shows "Blog post not found.".

Acceptance criteria:

- [ ] The form shows the title, the metadata, the image, the linked dictation and the body of the saved post.
- [ ] Save sends the change and shows the saved title; an API error is shown as a message.
- [ ] An unknown id shows "Blog post not found.".

### FR-110 CMS blog delete button

The edit page of FR-109 has a **Delete** button (BLOG-04). The first click asks for confirmation inline; the second click calls FR-107 and goes to `/blog`.

Acceptance criteria:

- [ ] The first click shows the confirmation; nothing is deleted until the second click.
- [ ] After a successful delete the page goes to `/blog`.
- [ ] A failed delete shows the API message and keeps the post.

## 5. Non-functional requirements

No new NFRs. The existing rules for `/api/v1`, the standard response format and the admin token (FR-56, FR-57) apply.

## 6. Functional design

### 6.1 Processing flow (create blog)

```mermaid
sequenceDiagram
    participant CMS
    participant Route as /api/v1/admin/blogs
    participant Ctrl as AdminBlogController
    participant Svc as BlogService
    participant Repo as PrismaBlogRepository
    participant DB as MySQL

    CMS->>Route: POST JSON (admin cookie)
    Route->>Ctrl: requireAdmin, create
    Ctrl->>Svc: create(input)
    Svc->>Repo: findBySlug(slugify(name))
    Repo->>DB: select blog
    alt slug taken
        Svc-->>Ctrl: 409 BLOG_NAME_TAKEN
    else dictationId given and missing
        Svc-->>Ctrl: 404 DICTATION_NOT_FOUND
    else ok
        Svc->>Repo: create(row)
        Repo->>DB: insert blog
        Svc-->>Ctrl: view
        Ctrl-->>CMS: 201 view
    end
```

### 6.2 API endpoints

| Method | Path | Request | Success | Errors |
| ------ | ---- | ------- | ------- | ------ |
| POST | `/api/v1/admin/blogs` | JSON (FR-100) | 201 view | 400 `BAD_REQUEST`, 401 `UNAUTHORIZED`, 404 `DICTATION_NOT_FOUND`, 409 `BLOG_NAME_TAKEN` |
| POST | `/api/v1/admin/blogs/images` | multipart `file` (FR-101) | 201 `{ url }` | 400 `BAD_REQUEST`, 401 `UNAUTHORIZED`, 413 `FILE_TOO_LARGE` |
| GET | `/api/v1/admin/blogs` | none (FR-104) | 200 array of views | 401 `UNAUTHORIZED` |
| GET | `/api/v1/admin/blogs/:id` | none (FR-105) | 200 view | 401 `UNAUTHORIZED`, 404 `BLOG_NOT_FOUND` |
| PATCH | `/api/v1/admin/blogs/:id` | JSON as FR-100 (FR-106) | 200 view | 400 `BAD_REQUEST`, 401 `UNAUTHORIZED`, 404 `BLOG_NOT_FOUND` or `DICTATION_NOT_FOUND` |
| DELETE | `/api/v1/admin/blogs/:id` | none (FR-107) | 200 `{ id }` | 401 `UNAUTHORIZED`, 404 `BLOG_NOT_FOUND` |

All answers use the standard envelope (functional-design.md §4). The new error codes are `BLOG_NAME_TAKEN` (409) and `BLOG_NOT_FOUND` (404).

### 6.3 Data model

```prisma
model Blog {
  id          Int       @id @default(autoincrement())
  name        String    @db.VarChar(255)
  slug        String    @unique @db.VarChar(255)
  detail      String    @db.Text
  imageUrl    String?   @map("image_url") @db.VarChar(500)
  dictationId Int?      @map("dictation_id")
  dictation   Dictation? @relation(fields: [dictationId], references: [id], onDelete: SetNull)
  category    String?   @db.VarChar(100)
  keyword     String?   @db.VarChar(255)
  description String?   @db.VarChar(500)
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  @@index([dictationId])
  @@map("blog")
}
```

`Dictation` gets the back relation `blogs Blog[]`. Deleting a dictation keeps its blog posts and clears `dictation_id` (UA-76). The idea's column `dictation_file` is not stored: it is read through the relation (`dictation.fileUrl`).

### 6.4 Validation rules

- The rules of FR-100 and FR-101 are checked with zod in the controller, as the dictation controller does.
- `detail` is stored as received from the rich-text box. The CMS builds it from the toolbar only (FR-103). Sanitising it for display is left to the home site when it shows posts (OQ-32).

### 6.5 Layers and names

| Layer | Name |
| ----- | ---- |
| Repository | `BlogRepository` (interface), `PrismaBlogRepository` (table `blog`) |
| Service | `BlogService` (create, image upload, slug and dictation checks) |
| Controller | `AdminBlogController` (`create`, `uploadImage`) |
| Routes | `createAdminBlogRouter` in `src/routes/admin-blog.routes.ts` |
| Storage | `DiskFileStorage` on `<file folder>/blog` |
| Errors | `BLOG_NAME_TAKEN` (409) |
| Env | `BLOG_IMAGE_MAX_BYTES` (default 5 242 880) |

## 7. Impact on existing specs

- **Env variable:** `BLOG_IMAGE_MAX_BYTES` (architecture.md §5, `.env.example`).
- **Folder:** `backend/public/file/blog/` (repository-structure.md), ignored by git like the other uploads.
- **Error codes:** `BLOG_NAME_TAKEN` (409) and `BLOG_NOT_FOUND` (404) (functional-design.md §4.3).
- **Term:** Blog, rich-text box (glossary.md).
- **Relation:** `Dictation` to `Blog`, `onDelete: SetNull` (dictation-requirement.md §6.5 is unchanged; the new relation is listed here).

## 8. Assumptions

| ID    | Assumption |
| ----- | ---------- |
| UA-74 | A post's slug is the slugified name. Two posts with the same slug are refused with 409 `BLOG_NAME_TAKEN`, the same rule as for dictations. |
| UA-75 | Images are JPEG, PNG, GIF or WebP. Other formats are refused. The limit is `BLOG_IMAGE_MAX_BYTES`. |
| UA-76 | Deleting a dictation keeps its posts and clears `dictation_id`. The idea does not say otherwise. |
| UA-77 | The idea file's table name `word` is read as `blog` (the idea is for blog posts). |
| UA-78 | `document.execCommand` is used for the rich-text box. It is deprecated but supported by all major browsers, and it needs no new dependency. A library can replace it later without changing the stored HTML. |
| UA-79 | Superseded by BLOG-02 to BLOG-04: the CMS has the list, the edit page and delete. |
| UA-80 | The slug is set when the post is created and does not change on edit, so links stay valid. A rename changes only the name. |
| UA-81 | The idea file has two sections titled "BLOG-03 - ADMIN DELETE BLOG"; the second is read as BLOG-04. |
| UA-82 | Deleting a post removes its row only. Its images stay under `/file/blog/`, as an admin may still use them. |

## 9. Open Questions

| ID    | Question | Blocks design? |
| ----- | -------- | -------------- |
| OQ-32 | Should the stored HTML be sanitised on save (server side) as well as on display? The admin is the only writer today, so the risk is low; the home site must sanitise when it shows posts. | No |
