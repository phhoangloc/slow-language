# Dictation — Requirement (DICTATION-01 to DICTATION-06)

> Source: ideas/dictation.idea.md · Updated: 2026-12-11

## 1. Overview and goals

An administrator uploads an mp3 file in the CMS. The backend sends the audio to the Gemini API, which creates the subtitle (the transcript of the speech) from it. The backend stores the mp3 and creates a **dictation** row with the file URL and the subtitle. The CMS page shows the upload progress and reports the result.

Goals:

| ID  | Goal                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ |
| G1  | An admin uploads an mp3 in the CMS and sees the upload progress.                                                                     |
| G2  | The backend creates the subtitle, WebVTT text with timestamps, from the mp3 with the Gemini API, configured in `.env`.               |
| G3  | A dictation (name, file URL, image URL, subtitle) is saved and can be served publicly.                                               |
| G4  | Creating a dictation whose name is already used is refused with a clear message.                                                     |
| G5  | An admin sees the list of dictations in the CMS and can read one dictation through the API (DICTATION-02).                           |
| G6  | An admin edits the name and the subtitle of a dictation in the CMS; the file stays unchanged (DICTATION-03).                         |
| G7  | An admin deletes a dictation, with its mp3 file, from the edit page (DICTATION-04).                                                  |
| G8  | An admin creates a dictation from a YouTube link: the audio of the video is downloaded, then the subtitle is created (DICTATION-05). |
| G9  | After a dictation is created, the CMS shows its sentences (DICTATION-01).                                                            |
| G10 | Anyone on the home site sees the saved dictations, opens one and plays its sentences (DICTATION-06).                                 |
| G11 | Anyone on the home site can create a subtitle from an mp3, mp4 or YouTube link without saving it (DICTATION-06).                     |

## 2. Scope

DICTATION-05 adds creating a dictation from one YouTube video link (FR-89 to FR-92). Only the audio of that one video is downloaded, as mp3 (UA-65, UA-66). Playlists, live streams, other sites, and video files are out of scope.

DICTATION-06 (the second block titled DICTATION-05 in the idea file, renamed to avoid the clash) adds public pages on the home site: a list of saved dictations, a page per dictation, and a preview that creates a subtitle without saving anything (FR-93 to FR-96). Accounts, saving from the home site, and deleting are out of scope.

| In scope                                                                                                               | Out of scope                                                 |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Gemini connection through `GEMINI_API_KEY` and `GEMINI_TRANSCRIBE_MODEL` in `.env`                                     | Changing the mp3 file or the image                           |
| `POST /api/v1/admin/dictations`: create a dictation from an mp3 (DICTATION-01)                                         | Choosing or uploading an image for a dictation (see OQ-19)   |
| Table `dictation` (name, file URL, image URL, subtitle)                                                                | Playing the audio in the home app                            |
| CMS page `/dictation/new`: mp3 input, progress bar, create button, result message                                      | Paging of the list (see OQ-23)                               |
| Subtitle creation through the Gemini API (WebVTT text with timestamps)                                                 | Background jobs, retries, changing the timing of a sentence  |
| `GET /api/v1/admin/dictations` and `GET /api/v1/admin/dictations/:id`: list and view one dictation (DICTATION-02)      | —                                                            |
| CMS navigator item `dictation` and the list page `/dictation` with a play button per dictation (DICTATION-02)          | Showing the created date or the subtitle in the list (UA-47) |
| `PATCH /api/v1/admin/dictations/:id` and the edit page `/dictation/:id`: edit the name and the subtitle (DICTATION-03) | Editing the mp3 file or the image (UA-51)                    |
| `DELETE /api/v1/admin/dictations/:id` and the delete button on the edit page (DICTATION-04, FR-87, FR-88)              | Undo, trash or soft delete (UA-58)                           |
| Playing one sentence of the mp3 from its timestamps on the edit page (DICTATION-03, FR-86)                             | Changing the timing of a sentence (UA-57)                    |

## 3. Affected applications and roles

| Application | Role                                  | Responsibility                                                                                                                                                                                                                                                                                                         |
| ----------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| backend     | Administrator (admin token, ADMIN-01) | `POST /api/v1/admin/dictations` (create, calls the Gemini API, stores the mp3 and the row); `GET /api/v1/admin/dictations` and `GET /api/v1/admin/dictations/:id` (read); `PATCH /api/v1/admin/dictations/:id` (update the name and the subtitle); `DELETE /api/v1/admin/dictations/:id` (delete the row and its mp3). |
| cms         | Administrator                         | Navigator item `dictation`; page `/dictation`: list of dictations, each name links to the edit page; page `/dictation/new`: choose the mp3, see the upload progress, create the dictation; page `/dictation/:id`: edit the name and the subtitle, delete the dictation.                                                |
| home        | —                                     | Not affected.                                                                                                                                                                                                                                                                                                          |

## 4. Functional requirements

### FR-73 Gemini connection configuration

The backend reads the Gemini settings from `.env`: `GEMINI_API_KEY` (secret) and `GEMINI_TRANSCRIBE_MODEL` (default `gemini-3.5-flash-lite`, UA-37). The key is required only by dictation creation. Without the key the app still starts, and dictation creation answers `503`.

Acceptance criteria:

- [ ] With `GEMINI_API_KEY` unset, the server starts; `POST /api/v1/admin/dictations` returns `503` `SERVICE_UNAVAILABLE` and stores nothing.
- [ ] With `GEMINI_TRANSCRIBE_MODEL` unset, the model used is `gemini-3.5-flash-lite`.
- [ ] `backend/.env.example` lists `GEMINI_API_KEY` (placeholder) and `GEMINI_TRANSCRIBE_MODEL=gemini-3.5-flash-lite`.
- [ ] The key is never returned in a response and never written to the logs (NFR-08).

### FR-74 Create dictation API

An admin creates a dictation with `multipart/form-data`: field `file` (required, an mp3) and `name` (optional, text).

Acceptance criteria:

- [ ] `POST /api/v1/admin/dictations` with an admin token and an mp3 returns `201` and the dictation view (section 6.3).
- [ ] With no `name`, the name is the mp3 file name without its extension (UA-32).
- [ ] A request without the `file` field returns `400` `BAD_REQUEST`.
- [ ] A file that is not an `.mp3` returns `400` `BAD_REQUEST` with the message "File must be an mp3 file". Nothing is written.
- [ ] A file larger than `DICTATION_MAX_BYTES` (150 MB) returns `413` `FILE_TOO_LARGE`. Nothing is written.
- [ ] A name whose slug is already used by another dictation returns `409` `DICTATION_NAME_TAKEN` before the Gemini API is called. Nothing is written.
- [ ] Without an admin token the request returns `401` `UNAUTHORIZED`.
- [ ] After a `201`, the mp3 is stored under `FILE_UPLOAD_DIR/dictation/<slug>.mp3` and the row holds its `fileUrl` and `subtitle`.

### FR-75 Subtitle from the Gemini API

The backend sends the mp3 to the Gemini `generateContent` endpoint of `GEMINI_TRANSCRIBE_MODEL` and asks for WebVTT subtitles with timestamps, one cue per sentence (UA-33, UA-56). The WebVTT text Gemini returns is the subtitle.

Acceptance criteria:

- [ ] The request carries the mp3 as inline audio and the `x-goog-api-key` header with `GEMINI_API_KEY`.
- [ ] A Markdown code fence around the returned text is removed; the stored subtitle starts with `WEBVTT` and has at least one `start --> end` cue.
- [ ] If Gemini answers with an error, an empty text, or a text that does not start with `WEBVTT`, the request returns `502` `SUBTITLE_FAILED`; nothing is written.
- [ ] A Gemini request that takes longer than 180 seconds fails with `502` `SUBTITLE_FAILED`.

### FR-76 Dictation storage and data

A dictation is one row in the `dictation` table. Its mp3 is public at `/file/dictation/<slug>.mp3` (UA-34).

Acceptance criteria:

- [ ] The row has `name`, `slug` (unique), `fileUrl`, `imageUrl` (nullable), `subtitle`, `createdAt` and `updatedAt`.
- [ ] `GET /file/dictation/<slug>.mp3` returns the stored bytes without a token, with `X-Content-Type-Options: nosniff`.
- [ ] If the row cannot be saved, the stored mp3 is removed, so no orphan file is left behind.

### FR-77 CMS create dictation page

The page `/dictation/new` has an mp3 drop zone (or picker), a progress bar and a **Create dictation** button.

Acceptance criteria:

- [ ] Only mp3 files are accepted in the picker and the drop zone; another file shows "File must be an mp3 file" and is not sent.
- [ ] While the file uploads, the progress bar shows the upload percentage (0 to 100) and the button shows "Uploading…".
- [ ] After the upload is sent and while the subtitle is created, the page shows "Creating subtitle…" and the button is disabled.
- [ ] On success the page shows "Dictation has been created." (UA-39).
- [ ] The button is disabled while a request is pending.

### FR-78 CMS create dictation page: errors

Acceptance criteria:

- [ ] `DICTATION_NAME_TAKEN` shows "A dictation with this name already exists."
- [ ] `SUBTITLE_FAILED` shows "The subtitle could not be created. Try again."
- [ ] `SERVICE_UNAVAILABLE`, `FILE_TOO_LARGE`, `BAD_REQUEST`, `UNAUTHORIZED` and a network failure show a readable message; raw bodies and stack traces are never shown.
- [ ] After an error the progress bar is reset and the admin can choose another file.

### FR-79 List dictations API

`GET /api/v1/admin/dictations` returns every dictation, newest first, as an array of dictation views (section 6.3). DICTATION-02.

Acceptance criteria:

- [ ] With an admin token the response is `200` and `data` is an array; each item has the fields of the dictation view.
- [ ] Newest first: the dictation created last is the first item (UA-43).
- [ ] With no dictations the array is empty.
- [ ] Without an admin token the response is `401` `UNAUTHORIZED`.

### FR-80 Dictation detail API

`GET /api/v1/admin/dictations/:id` returns one dictation view (UA-42). DICTATION-02.

Acceptance criteria:

- [ ] An existing id returns `200` and the dictation view.
- [ ] An unknown id returns `404` `DICTATION_NOT_FOUND` with the message "Dictation not found".
- [ ] An id that is not a positive integer returns `400` `BAD_REQUEST`.
- [ ] Without an admin token the response is `401` `UNAUTHORIZED`.

### FR-81 CMS navigator item dictation

Acceptance criteria:

- [ ] The CMS navigator has an item labelled `dictation` linking to `/dictation`, after `file` (UA-44).
- [ ] The header title on `/dictation` and `/dictation/new` is `dictation`.

### FR-82 CMS dictation list page

The page `/dictation` lists every dictation. Each item shows only the **name** and a **play button** (FR-83). A **New dictation** link goes to `/dictation/new`.

Acceptance criteria:

- [ ] The list shows one item per dictation from `GET /api/v1/admin/dictations`, newest first.
- [ ] Each item shows its name and a play button; the list does not show the subtitle or the created date (UA-47).
- [ ] The name of each item is a link to `/dictation/:id` (FR-85).
- [ ] An empty list shows "No dictations yet".
- [ ] While the request is pending the page shows "Loading…"; a request error shows an error message, and the raw body is never shown.

### FR-83 Dictation play button with progress

The play button of a dictation plays its audio from `fileUrl`. A circle around the button shows how much of the audio has played. While the audio plays, the button shows a pause icon; pressing it pauses the audio and the button shows the play icon again. DICTATION-02.

Acceptance criteria:

- [ ] Pressing the play icon starts the audio of that dictation and the icon changes to a pause icon.
- [ ] Pressing the pause icon pauses that audio and the icon changes back to a play icon.
- [ ] The circle fills in step with the playback position (0 % at the start, 100 % at the end, from the audio's current time and duration).
- [ ] When the audio ends, the icon returns to play and the circle is empty again (UA-46).
- [ ] Each item plays independently (UA-46).

### FR-84 Update dictation API

`PATCH /api/v1/admin/dictations/:id` changes the name and/or the subtitle of one dictation. The file, the slug and the image are not changed (UA-49). DICTATION-03.

Acceptance criteria:

- [ ] A JSON body with `name` and/or `subtitle` returns `200` and the dictation view with the new values; `updatedAt` is set to the time of the change.
- [ ] `name` is trimmed and has 1 to 255 characters; `subtitle` is trimmed and not empty. A value that breaks these rules, or a body with neither field, returns `400` `BAD_REQUEST`.
- [ ] A new name whose slug is used by another dictation returns `409` `DICTATION_NAME_TAKEN`; the row is not changed.
- [ ] An unknown id returns `404` `DICTATION_NOT_FOUND`; an id that is not a positive integer returns `400` `BAD_REQUEST`.
- [ ] Renaming does not change `slug` or `fileUrl`, so the mp3 URL stays the same (UA-49).
- [ ] Without an admin token the response is `401` `UNAUTHORIZED`.

### FR-85 CMS edit dictation page

The page `/dictation/:id` shows one dictation for editing: a **Name** field, the file name (read only), and the subtitle as a list of sentences (UA-50). Each sentence has an edit button; pressing it turns the sentence into a text field, and **Done** keeps the change. **Save** sends the name and the subtitle. The image is not shown (UA-51). DICTATION-03.

Acceptance criteria:

- [ ] The page loads the dictation with `GET /api/v1/admin/dictations/:id` and shows its name, its file name (no file input) and its subtitle sentences.
- [ ] The edit button of a sentence turns it into a text field; **Done** returns to the sentence list with the new text.
- [ ] Clicking a sentence plays it from the mp3 (FR-86).
- [ ] **Save** sends `PATCH /api/v1/admin/dictations/:id` with `name` and `subtitle` (the WebVTT text rebuilt from the sentences, with the timing of each sentence unchanged) and shows "Dictation has been saved."
- [ ] An empty name or an empty subtitle is refused on the page and nothing is sent.
- [ ] `DICTATION_NAME_TAKEN` shows "A dictation with this name already exists."; `NOT_FOUND` for the id shows "Dictation not found."; other errors show a readable message and never the raw body (FR-78 rules).
- [ ] The save button is disabled while the request is pending.

### FR-86 Play a sentence

On the edit page (FR-85), a click on a sentence plays that part of the dictation's mp3 from the cue's start time and pauses at its end time (UA-55). A click on another sentence plays that part instead. A dictation whose subtitle has no timing (created before this change, UA-54) plays nothing and shows a message. DICTATION-03.

Acceptance criteria:

- [ ] Clicking a sentence starts the mp3 at the sentence start time; the mp3 pauses at the sentence end time.
- [ ] Clicking another sentence while one plays stops the first and plays the new one.
- [ ] A dictation with no timing shows "This dictation has no timing. Create it again to play sentences." and plays nothing.
- [ ] Clicking the edit button does not play the sentence.

### FR-87 Delete dictation API

`DELETE /api/v1/admin/dictations/:id` deletes one dictation: its row and its mp3 file (UA-58, UA-59). DICTATION-04.

Acceptance criteria:

- [ ] With an admin token and an existing id the response is `200` and `data` is `{ "id": <deleted id> }`.
- [ ] After the delete, `GET /api/v1/admin/dictations/:id` returns `404` `DICTATION_NOT_FOUND` and the mp3 URL returns `404`.
- [ ] An unknown id returns `404` `DICTATION_NOT_FOUND`; an id that is not a positive integer returns `400` `BAD_REQUEST`.
- [ ] Without an admin token the response is `401` `UNAUTHORIZED`.

### FR-88 Delete button on the edit page

The edit page (FR-85) has a **Delete** button. Pressing it shows an inline confirmation: "Delete this dictation and its mp3? This cannot be undone." with **Yes, delete** and **Cancel** (UA-60). DICTATION-04.

Acceptance criteria:

- [ ] **Cancel** closes the confirmation and sends nothing.
- [ ] **Yes, delete** sends `DELETE /api/v1/admin/dictations/:id`; while it is pending the buttons are disabled.
- [ ] On success the page goes to `/dictation`, which shows "Dictation has been deleted." (the page is left, so the list shows the result).
- [ ] A failure shows a readable message (FR-78 rules); the dictation stays on the page.

### FR-89 Create dictation from a YouTube link API

`POST /api/v1/admin/dictations/from-youtube` with the JSON body `{ "url": string, "name"?: string }` creates a dictation from one YouTube video (DICTATION-05). The backend downloads the audio of the video (FR-92), then stores and transcribes it the same way as FR-74 and FR-75. The name defaults to the video title (UA-67). The response is the dictation of FR-76 with status 201.

Acceptance criteria:

- [ ] With an admin token and a valid link the response is `201`; `data.fileUrl` ends with `.mp3` and `data.subtitle` starts with `WEBVTT`.
- [ ] Without `name` the dictation is named after the video title; a name whose slug another dictation uses returns `409` `DICTATION_NAME_TAKEN`; nothing is written.
- [ ] A link that is not `https` on `youtube.com`, `www.youtube.com`, `m.youtube.com` or `youtu.be` returns `400` `BAD_REQUEST` before any download (UA-65).
- [ ] Without an admin token the response is `401` `UNAUTHORIZED`.
- [ ] Without `GEMINI_API_KEY` the response is `503` `SERVICE_UNAVAILABLE`; nothing is written (as FR-74).
- [ ] A download failure returns `502` `YOUTUBE_DOWNLOAD_FAILED`; a subtitle failure returns `502` `SUBTITLE_FAILED`; nothing is written.
- [ ] Audio larger than `DICTATION_MAX_BYTES` returns `413` `FILE_TOO_LARGE`; nothing is written.

### FR-90 CMS create dictation from a YouTube link

The create page (FR-77) has a **YouTube link** field and a **Create from link** button next to the file input. Each action creates one dictation. While the link is being processed the page shows "Downloading from YouTube… this can take a few minutes." The server answers once, so the page has no separate subtitle step (DICTATION-05).

Acceptance criteria:

- [ ] The button is disabled while the link is empty or a request is running.
- [ ] A link that is refused with `400` shows "The link must be a YouTube video link.".
- [ ] A `502` `YOUTUBE_DOWNLOAD_FAILED` shows "The video could not be downloaded. Check the link and try again." (FR-78 rules otherwise).
- [ ] On success the new dictation's sentences are shown (FR-91).

### FR-91 CMS shows the sentences after a dictation is created

After a dictation is created from a file (FR-77) or from a link (FR-90), the create page lists its sentences read-only, in order, each with its start and end time, and a link **Edit** to `/dictation/:id`. The sentences come from the subtitle returned by the create API. A subtitle with no sentences shows "No subtitle sentences". Starting another create clears the list (DICTATION-01).

Acceptance criteria:

- [ ] Every sentence of the new dictation is listed in order, with its times.
- [ ] The **Edit** link opens `/dictation/:id` of the new dictation.
- [ ] A new create request clears the previous list.

### FR-92 YouTube audio download

The backend downloads only the audio of one YouTube video, with `yt-dlp` (`YT_DLP_PATH`), converted to mp3 by `yt-dlp` with ffmpeg. The download runs in a temporary folder that is removed afterwards. The title is read first with `yt-dlp --print title`. The URL is passed as an argument, never through a shell, and after `--`. `--no-playlist` makes sure a playlist link downloads one video (UA-65, UA-66). The download is stopped after 10 minutes (DICTATION-05).

Acceptance criteria:

- [ ] Only the audio of one video is downloaded and stored as mp3.
- [ ] A link on another host is refused before `yt-dlp` runs.
- [ ] A missing `yt-dlp`, a failing download or a download longer than 10 minutes returns `502` `YOUTUBE_DOWNLOAD_FAILED`; a timed-out download is stopped.
- [ ] The temporary folder is removed in every case.

### FR-93 Public list and detail of dictations API

`GET /api/v1/dictations` returns the saved dictations, newest first, with `id`, `name`, `slug` and `fileUrl`. `GET /api/v1/dictations/:slug` returns one dictation with `name`, `slug`, `fileUrl` and `subtitle`. Both need no token (DICTATION-06). The response uses the standard envelope (functional-design §4).

Acceptance criteria:

- [ ] Without a token the list returns `200` with `data` an array (empty when nothing is saved).
- [ ] A known slug returns `200` with the fields above; an unknown slug returns `404` `DICTATION_NOT_FOUND`.
- [ ] The public responses contain no admin-only data and no file contents.

### FR-94 Preview create API (no save)

Two public endpoints create a subtitle without saving anything (DICTATION-06, UA-70):

- `POST /api/v1/dictations/preview/file`: multipart field `file` (mp3 or mp4, at most `DICTATION_MAX_BYTES`).
- `POST /api/v1/dictations/preview/youtube`: JSON `{ "url": string }`, a YouTube link (FR-92, UA-65).

Each returns `200` with `data` `{ name, subtitle }`. `name` is the file name without extension, or the video title. Nothing is written to the database or to the file folder, and the audio is not kept after the answer.

Acceptance criteria:

- [ ] A valid mp3 or mp4 returns `200` with a WebVTT `subtitle`; the dictation list does not change.
- [ ] A file that is not mp3 or mp4 returns `400` `BAD_REQUEST`; a file over `DICTATION_MAX_BYTES` returns `413` `FILE_TOO_LARGE`.
- [ ] A link that is not a YouTube link returns `400` `BAD_REQUEST`; a failed download returns `502` `YOUTUBE_DOWNLOAD_FAILED`.
- [ ] A failed subtitle returns `502` `SUBTITLE_FAILED`; a missing `GEMINI_API_KEY` returns `503` `SERVICE_UNAVAILABLE`.

### FR-95 Home page: create preview and list

The home page `/` has two areas (DICTATION-06):

- **Create:** a YouTube link input with a round arrow button (**Create from link**) beside it; a file control labelled **Upload a file**, with an upload icon, that shows the chosen file name, and a round arrow button (**Create dictation**) beside it. A round button is hidden (`disabled:invisible`) while it is disabled. A progress bar shows while a file uploads. The buttons call the preview API (FR-94). The result shows the name, as a button; the home page shows no save action and no save note (idea change, 2026-12-11). The sentences open in a modal (FR-97). The preview is not saved (decision 2026-12-11, UA-70). It is not saved, and it is cleared on reload.
- **Saved dictations:** not listed on the home page (idea change, 2026-12-11). The saved-dictation page of FR-96 is removed from the home site for now and will be added again later (idea change, 2026-12-11).

Acceptance criteria:

- [ ] A file that is not mp3 or mp4 is refused before upload with "File must be an mp3 or mp4 file".
- [ ] The progress bar shows the upload percentage, then "Creating subtitle…".
- [ ] Errors show a readable message; nothing is added to the saved list.
- [ ] The create result shows no sentence list.
- [ ] The home page renders no saved-dictation list.
- [ ] Every enabled icon button shows a pointer on hover; a disabled round button is hidden, not greyed out.

### FR-96 Home dictation page (removed for now)

Removed from the home site on 2026-12-11 (idea change). It will be added again later; the rules below are kept for that.

`/dictation/<slug>` shows one saved dictation (DICTATION-06, idea change 2026-12-11): its name, an audio player for its mp3 (`fileUrl`), and the list of its sentences. A click on a sentence plays that part of the mp3 from its start to its end time and pauses there (FR-86 rules). A dictation without timing shows "This dictation has no timing." and plays nothing. An unknown slug shows "Dictation not found.".

Acceptance criteria:

- [ ] The page loads the dictation with `GET /api/v1/dictations/:slug` and shows its name, player and sentences.
- [ ] A click on a sentence plays from its start to its end time and pauses at the end.
- [ ] An unknown slug shows "Dictation not found." with status 404.

### FR-97 Home create result: sentences in a modal

After a create on the home page (FR-95) the created name is a button. A click opens a black modal titled with the name. The modal has a large round play/pause button in the centre, with a progress ring around it that follows the sentence being played, and the typing box of FR-99 under it. An icon button opens the list of all sentences (FR-98). The X in the top-right corner closes the modal. Escape closes the list first if it is open, otherwise the modal. The modal opens with the audio playing (idea change, 2026-12-11). The sentences are not listed inline, and the dictation is still not saved (UA-70).

Acceptance criteria:

- [ ] The created name is a button; the page shows no sentence list inline.
- [ ] A click on the name opens a modal titled with the name; the modal shows the play/pause button, the typing box and the list icon.
- [ ] The X closes the modal; Escape closes the list if it is open, otherwise the modal.
- [ ] The modal opens with the audio playing.
- [ ] A subtitle without timing shows "This dictation has no timing." in the modal.

### FR-98 Sentence play in the create modal

The list icon of FR-97 opens a panel with all the sentences of the subtitle, each with its start and end time; the same icon closes the panel. A click on a sentence plays it from its start time, pauses at its end time (FR-86 rules), and closes the panel. Each row highlights on hover. A YouTube preview gets its audio from `audioUrl` in the preview response (FR-94, UA-73); a file preview plays the browser's copy of the file (idea change, 2026-12-11).

Acceptance criteria:

- [ ] The list icon opens the panel; a second click on it closes the panel.
- [ ] A click on a sentence plays it from its start, pauses at its end, and closes the panel. Each row shows its start and end time and highlights on hover.
- [ ] A YouTube preview response includes `audioUrl`; `GET` on it returns the mp3 with `Content-Type: audio/mpeg`, and `206` for a Range request.
- [ ] An unknown or expired audio id returns `404` `PREVIEW_AUDIO_NOT_FOUND`.
- [ ] The audio is removed after `PREVIEW_AUDIO_TTL_SECONDS` (default 1800) and never written to the database or the dictation folder.

### FR-99 Typing box and Space in the create modal

The create modal of FR-97 has a typing box under the play button. It has no border and no background, and a blinking underline shows where the next letter goes. The box is focused when the modal opens and after a sentence is chosen. A key is accepted only when the text stays on the next word of the sentence: each finished word must match the sentence word for word, and the word being typed must be the start of the next word. Case and punctuation are ignored. When every word is typed, the sentence shows in the box. Space after the last word moves on to the next sentence and plays it; the sentence audio ending by itself does not move on. Shift+Space plays or pauses, like the round button, and types no space (idea change, 2026-12-11).

Acceptance criteria:

- [ ] A letter that does not continue the next word is not accepted.
- [ ] When every word of the sentence is typed in order, the sentence shows in the box.
- [ ] Space after the complete sentence plays the next sentence; Space while the sentence is incomplete is added to the typed text and does not move on.
- [ ] Shift+Space toggles play and pause and adds no space.
- [ ] The box is focused when the modal opens and after a sentence is chosen.

## 5. Non-functional requirements

No new NFRs. Existing rules apply: NFR-08 (authentication and secrets: the Gemini key lives only in `.env`) and the response format in `functional-design.md` §4.

## 6. Functional design

### 6.1 Processing flow (create)

```mermaid
sequenceDiagram
  participant C as CMS (/dictation/new)
  participant R as admin-dictation.routes
  participant K as AdminDictationController
  participant S as DictationService
  participant G as SubtitleGenerator (Gemini)
  participant D as Disk (public/file/dictation)
  participant P as DictationRepository
  participant DB as MySQL (dictation)
  C->>R: POST /api/v1/admin/dictations (multipart, XHR with progress)
  R->>R: requireAdmin, multer (memory, DICTATION_MAX_BYTES)
  R->>K: create(req, res)
  K->>S: create({ buffer, originalName, mimeType }, { name? })
  S->>S: check .mp3, size, derive name and slug
  S->>P: findBySlug(slug)
  S->>G: createSubtitle(buffer, mimeType)
  G-->>S: transcript text (or 502 / 503)
  S->>D: write dictation/slug.mp3
  S->>P: create(row)
  P->>DB: INSERT dictation
  S-->>K: DictationView
  K-->>C: 201 ApiResponse
```

If the row cannot be saved, the service removes the stored mp3 and rethrows.

### 6.2 Processing flow (CMS)

The CMS sends the form with `XMLHttpRequest` so that `upload.onprogress` drives the progress bar. `fetch` has no upload progress, so the API client gets one progress-aware call (`lib/api/client.ts`). The envelope rules (FR-16) stay the same.

### 6.3 API endpoints

Base path `/api/v1`. The endpoint needs the admin access token (ADMIN-01). Dictation view:

```json
{
  "id": 1,
  "name": "Lesson 1",
  "slug": "lesson-1",
  "fileUrl": "/file/dictation/lesson-1.mp3",
  "imageUrl": null,
  "subtitle": "Hello, this is a short dictation test.",
  "createdAt": "2026-12-11T08:00:00.000Z",
  "updatedAt": "2026-12-11T08:00:00.000Z"
}
```

| Method | Path                             | Request                                    | Success                                             | Status codes                      | Error codes                                                                                                                                  |
| ------ | -------------------------------- | ------------------------------------------ | --------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/admin/dictations`              | multipart: `file` (required, mp3), `name?` | `201` `data` dictation view                         | 201, 400, 401, 409, 413, 502, 503 | `BAD_REQUEST`, `UNAUTHORIZED`, `DICTATION_NAME_TAKEN`, `FILE_TOO_LARGE`, `SUBTITLE_FAILED`, `SERVICE_UNAVAILABLE`                            |
| GET    | `/admin/dictations`              | — (admin token)                            | `200` `data` dictation view[]                       | 200, 401                          | `UNAUTHORIZED`                                                                                                                               |
| GET    | `/admin/dictations/:id`          | — (admin token)                            | `200` `data` dictation view                         | 200, 400, 401, 404                | `BAD_REQUEST`, `UNAUTHORIZED`, `DICTATION_NOT_FOUND`                                                                                         |
| PATCH  | `/admin/dictations/:id`          | JSON: `name?`, `subtitle?` (admin token)   | `200` `data` dictation view                         | 200, 400, 401, 404, 409           | `BAD_REQUEST`, `UNAUTHORIZED`, `DICTATION_NOT_FOUND`, `DICTATION_NAME_TAKEN`                                                                 |
| DELETE | `/admin/dictations/:id`          | — (admin token)                            | `200` `data` `{ id }`                               | 200, 400, 401, 404                | `BAD_REQUEST`, `UNAUTHORIZED`, `DICTATION_NOT_FOUND`                                                                                         |
| POST   | `/admin/dictations/from-youtube` | JSON `{ url, name? }` (admin token)        | `201` `data` dictation (FR-76)                      | 201, 400, 401, 409, 413, 502, 503 | `BAD_REQUEST`, `UNAUTHORIZED`, `DICTATION_NAME_TAKEN`, `FILE_TOO_LARGE`, `YOUTUBE_DOWNLOAD_FAILED`, `SUBTITLE_FAILED`, `SERVICE_UNAVAILABLE` |
| GET    | `/dictations`                    | — (public)                                 | `200` `data` array of `{ id, name, slug, fileUrl }` | 200                               | —                                                                                                                                            |
| GET    | `/dictations/:slug`              | — (public)                                 | `200` `data` `{ name, slug, fileUrl, subtitle }`    | 200, 404                          | `DICTATION_NOT_FOUND`                                                                                                                        |
| POST   | `/dictations/preview/file`       | multipart `file` (public)                  | `200` `data` `{ name, subtitle }`                   | 200, 400, 413, 502, 503           | `BAD_REQUEST`, `FILE_TOO_LARGE`, `SUBTITLE_FAILED`, `SERVICE_UNAVAILABLE`                                                                    |
| POST   | `/dictations/preview/youtube`    | JSON `{ url }` (public)                    | `200` `data` `{ name, subtitle }`                   | 200, 400, 502, 503                | `BAD_REQUEST`, `YOUTUBE_DOWNLOAD_FAILED`, `SUBTITLE_FAILED`, `SERVICE_UNAVAILABLE`                                                           |
| GET    | `/dictations/preview/audio/:id`  | — (public)                                 | Raw audio bytes (`audio/mpeg`), with Range support  | 200, 206, 404                     | `PREVIEW_AUDIO_NOT_FOUND`                                                                                                                    |
| GET    | `/file/dictation/:name`          | — (public, no token)                       | `200` the mp3 bytes                                 | 200, 404                          | —                                                                                                                                            |

### 6.4 Validation rules

| Field      | Rule                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------- |
| `file`     | Required; extension `mp3` or `mp4` (UA-35, UA-61); size at most `DICTATION_MAX_BYTES`.       |
| `name`     | Trimmed, 1 to 255 characters. Default: the file name without its extension (UA-32).          |
| `subtitle` | Update only (FR-84): trimmed, not empty.                                                     |
| slug       | Derived from `name` by the slug rule of the file feature (UA-21). Unique across `dictation`. |

### 6.5 Data model

```prisma
model Dictation {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(255)
  slug      String   @unique @db.VarChar(255)
  fileUrl   String   @map("file_url") @db.VarChar(500)
  imageUrl  String?  @map("image_url") @db.VarChar(500)
  subtitle  String   @db.Text
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("dictation")
}
```

### 6.6 Layers and names

| Layer      | Location                                           | Responsibility                                                                             |
| ---------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Route      | `src/routes/admin-dictation.routes.ts`             | `requireAdmin`, the multer upload middleware (shared with the file feature).               |
| Controller | `src/controllers/admin-dictation.controller.ts`    | Reads the request, validates the name, returns `created()`.                                |
| Service    | `src/services/dictation.service.ts`                | Rules: mp3, size, name, slug, uniqueness; calls the subtitle generator and the storage.    |
| Generator  | `src/services/subtitle-generator.ts`               | `SubtitleGenerator` interface, `GeminiSubtitleGenerator`, `UnconfiguredSubtitleGenerator`. |
| Storage    | `src/services/file-storage.ts` (`DiskFileStorage`) | The same disk class as the file feature, rooted at `FILE_UPLOAD_DIR/dictation`.            |
| Repository | `src/repositories/dictation.repository.ts`         | `DictationRepository` interface and `PrismaDictationRepository`.                           |
| Container  | `src/container.ts`                                 | Wires the generator, storage, repository, service and controller.                          |

### 6.7 Processing flow (list and detail, DICTATION-02)

```mermaid
sequenceDiagram
  participant C as CMS (/dictation)
  participant R as admin-dictation.routes
  participant K as AdminDictationController
  participant S as DictationService
  participant P as DictationRepository
  participant DB as MySQL (dictation)
  C->>R: GET /api/v1/admin/dictations (or /:id)
  R->>R: requireAdmin
  R->>K: list(req, res) or get(req, res)
  K->>S: list() or get(id)
  S->>P: findAll() or findById(id)
  P->>DB: SELECT dictation (newest first, or one row)
  DB-->>P: row(s)
  S-->>K: DictationView (404 DICTATION_NOT_FOUND when missing)
  K-->>C: 200 ApiResponse
```

### 6.8 Processing flow (update, DICTATION-03)

```mermaid
sequenceDiagram
  participant C as CMS (/dictation/:id)
  participant R as admin-dictation.routes
  participant K as AdminDictationController
  participant S as DictationService
  participant P as DictationRepository
  participant DB as MySQL (dictation)
  C->>R: PATCH /api/v1/admin/dictations/:id { name?, subtitle? }
  R->>R: requireAdmin
  R->>K: update(req, res)
  K->>K: validate body (zod), parse id
  K->>S: update(id, { name?, subtitle? })
  S->>P: findById(id)
  alt name changed
    S->>P: findBySlug(slug of new name)
    S-->>K: 409 DICTATION_NAME_TAKEN when another row has it
  end
  S->>P: update(id, { name?, slug unchanged, subtitle? })
  P->>DB: UPDATE dictation SET ... WHERE id
  S-->>K: DictationView
  K-->>C: 200 ApiResponse
```

### 6.9 Processing flow (delete, DICTATION-04)

```mermaid
sequenceDiagram
  participant C as CMS (/dictation/:id)
  participant R as admin-dictation.routes
  participant K as AdminDictationController
  participant S as DictationService
  participant P as DictationRepository
  participant F as Disk (public/file/dictation)
  participant DB as MySQL (dictation)
  C->>R: DELETE /api/v1/admin/dictations/:id
  R->>R: requireAdmin
  R->>K: remove(req, res)
  K->>S: remove(id)
  S->>P: findById(id)
  S->>P: delete(id)
  P->>DB: DELETE dictation WHERE id
  S->>F: remove dictation/slug.mp3
  S-->>K: { id }
  K-->>C: 200 ApiResponse
```

### 6.10 Processing flow (create from YouTube, DICTATION-05)

```mermaid
sequenceDiagram
  participant C as CMS (/dictation/new)
  participant R as admin-dictation.routes
  participant K as AdminDictationController
  participant S as DictationService
  participant Y as YtDlpDownloader
  participant G as GeminiSubtitleGenerator
  participant P as DictationRepository
  participant F as Disk (public/file/dictation)
  C->>R: POST /api/v1/admin/dictations/from-youtube { url, name? }
  R->>R: requireAdmin
  R->>K: createFromYoutube(req, res)
  K->>S: createFromYoutube(url, name)
  S->>S: check host (UA-65)
  S->>Y: download(url)
  Y-->>S: { title, mp3 }
  S->>S: name check, size check
  S->>G: createSubtitle(mp3)
  G-->>S: WebVTT
  S->>F: write dictation/<slug>.mp3
  S->>P: create(row)
  S-->>K: dictation
  K-->>C: 201 ApiResponse
```

### 6.11 Processing flow (public preview, DICTATION-06)

```mermaid
sequenceDiagram
  participant H as Home (/)
  participant R as dictation-public.routes
  participant K as PublicDictationController
  participant S as DictationService
  participant G as SubtitleGenerator (Gemini)
  participant Y as YoutubeDownloader (yt-dlp)
  H->>R: POST /api/v1/dictations/preview/file (or /youtube)
  R->>K: preview(req, res)
  K->>S: previewFile(upload) or previewYoutube(url)
  S->>Y: download audio (YouTube only)
  S->>G: createSubtitle(media)
  G-->>S: WebVTT
  S-->>K: { name, subtitle }
  K-->>H: 200 ApiResponse (nothing stored)
```

## 7. Impact on existing specs

| Spec                      | Change                                                                                                                                                                                                                                                      |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `functional-design.md`    | Endpoints `POST /admin/dictations`, `GET /admin/dictations`, `GET /admin/dictations/:id`, `PATCH /admin/dictations/:id`, `DELETE /admin/dictations/:id`; error codes `DICTATION_NAME_TAKEN` (409), `SUBTITLE_FAILED` (502) and `DICTATION_NOT_FOUND` (404). |
| `architecture.md`         | New env variables `GEMINI_API_KEY` and `GEMINI_TRANSCRIBE_MODEL`; the Gemini HTTP API as an external dependency; folder `FILE_UPLOAD_DIR/dictation`.                                                                                                        |
| `repository-structure.md` | New backend and CMS files listed in `repository-structure.md` §2.1.                                                                                                                                                                                         |
| `glossary.md`             | Terms: dictation, subtitle, WebVTT, Gemini API.                                                                                                                                                                                                             |
| `product-requirements.md` | Feature specs list links to this file.                                                                                                                                                                                                                      |
| `backend/README.md`       | Endpoint, env variables and the Gemini key.                                                                                                                                                                                                                 |

## 8. Assumptions

| ID    | Assumption                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UA-31 | The idea's table `dictation` holds the columns name, file (as `file_url`), image (as `image_url`, nullable) and subtitle. `slug` and the timestamps are system columns.                                                                                                                                                                                                                                                                                                                                                  |
| UA-32 | The idea's page has no name input, so the name defaults to the mp3 file name without its extension.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| UA-33 | The subtitle is WebVTT text with timestamps, one cue per sentence, asked from Gemini and stored as returned (code fence removed). The prompt says a new entry starts after every period (.) and that two sentences are never merged into one entry. It also asks for times on the media's own timeline, never past its length, and for no entry stretched over silence (UA-62 timing note). An earlier version stored plain text because the default model then returned no timestamps; UA-56 explains the model change. |
| UA-34 | The mp3 is stored in `FILE_UPLOAD_DIR/dictation/` and is public at `/file/dictation/<slug>.mp3` (UA-20 applies). Dictation files are not listed in the `file` table or on `/admin/files`.                                                                                                                                                                                                                                                                                                                                |
| UA-35 | Accepted files are `.mp3` and `.mp4` (UA-61 adds mp4). The size limit is `DICTATION_MAX_BYTES` (150 MB by default), separate from `FILE_MAX_BYTES`. Superseded in part by UA-61.                                                                                                                                                                                                                                                                                                                                         |
| UA-36 | Creation is synchronous: the request waits for Gemini, up to 180 seconds. The CMS progress bar shows the upload; "Creating subtitle…" covers the wait.                                                                                                                                                                                                                                                                                                                                                                   |
| UA-37 | The default model is `gemini-3.5-flash-lite` (UA-56). It is not checked against the Gemini model list here; change `GEMINI_TRANSCRIBE_MODEL` if Gemini does not accept it.                                                                                                                                                                                                                                                                                                                                               |
| UA-38 | The create endpoint is under `/admin/`, so it needs the admin token (ADMIN-01). The CMS is its only client.                                                                                                                                                                                                                                                                                                                                                                                                              |
| UA-39 | "dictation have been created (if it's existed)" is read as: a success message after creation, and a refusal with a clear message when the name is already used (FR-74, FR-78).                                                                                                                                                                                                                                                                                                                                           |
| UA-40 | Superseded in part: editing is in scope since DICTATION-03 (UA-48). Deleting stays out of scope (UA-52).                                                                                                                                                                                                                                                                                                                                                                                                                 |
| UA-41 | Superseded by UA-44: the idea now names a navigator item `dictation`.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| UA-42 | DICTATION-02 "view a dictation" is read as two read-only endpoints: the list for the CMS page `/dictation` (FR-79) and the detail by id (FR-80). Both need the admin token.                                                                                                                                                                                                                                                                                                                                              |
| UA-43 | The list is newest first, like the file list (FR-58). There is no paging in this release (OQ-23).                                                                                                                                                                                                                                                                                                                                                                                                                        |
| UA-44 | The idea names the navigator item `dictation`. It comes after `file`, in lower case like the other labels, and links to `/dictation` (FR-81).                                                                                                                                                                                                                                                                                                                                                                            |
| UA-45 | Superseded by UA-51: the CMS detail is the edit page `/dictation/:id` (FR-85), added by DICTATION-03 (OQ-24).                                                                                                                                                                                                                                                                                                                                                                                                            |
| UA-46 | The play button uses the browser audio element of that dictation. Starting one dictation does not pause another; the idea does not ask for that. The circle shows currentTime / duration.                                                                                                                                                                                                                                                                                                                                |
| UA-47 | The idea lists only the name and the play button for each item, so the list no longer shows the subtitle or the created date. The subtitle stays in the API (FR-79, FR-80).                                                                                                                                                                                                                                                                                                                                              |
| UA-48 | DICTATION-03 backend line says view a dictation, but the edit page must save changes. The backend therefore adds `PATCH /admin/dictations/:id` for the name and the subtitle; viewing is the detail endpoint (FR-80).                                                                                                                                                                                                                                                                                                    |
| UA-49 | Renaming changes only `name`. The slug, the file (`fileUrl`) and the image stay as they are, so a rename never moves the mp3. The new name is checked against the slug of the other dictations (FR-84, 409).                                                                                                                                                                                                                                                                                                             |
| UA-50 | The edit page shows one sentence per WebVTT cue, with its timing. A plain-text subtitle (UA-54) is split after `.`, `!` or `?` followed by a space; saving joins the sentences with one space.                                                                                                                                                                                                                                                                                                                           |
| UA-51 | The edit page has no file input, as the idea says (can not edit file); the file name is shown read only. The image is not shown on the page (OQ-19).                                                                                                                                                                                                                                                                                                                                                                     |
| UA-52 | Superseded by UA-58: DICTATION-04 adds deleting.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |     |
| UA-53 | Superseded by UA-55: a click plays the sentence from the mp3 instead of reading it with a browser voice.                                                                                                                                                                                                                                                                                                                                                                                                                 |
| UA-54 | Dictations created before this change hold a plain-text subtitle with no timing. They can be renamed and edited, but their sentences cannot be played; FR-86 says so.                                                                                                                                                                                                                                                                                                                                                    |
| UA-55 | A click on a sentence plays the dictation's own mp3 (`fileUrl`) from the cue start time to its end time. No second audio file is made.                                                                                                                                                                                                                                                                                                                                                                                   |
| UA-56 | The default model changes to `gemini-3.5-flash-lite` (admin decision, 2026-12-11). `gemini-3.5-transcribe` returned text without timestamps for WebVTT and JSON prompts; `gemini-3.5-flash-lite` returned timestamps on the test audio, but one word was transcribed in another language. Timing and wording accuracy on real files still need a manual check (OQ-27). The env name `GEMINI_TRANSCRIBE_MODEL` stays.                                                                                                     |
| UA-57 | Editing a sentence changes only its text. Its start and end times stay as Gemini returned them; the admin cannot change a time in this release.                                                                                                                                                                                                                                                                                                                                                                          |
| UA-58 | Delete is a hard delete: the dictation row and its mp3 file are removed. There is no trash and no undo in this release; the confirmation on the page is the only safeguard.                                                                                                                                                                                                                                                                                                                                              |
| UA-59 | The service removes the row first, then the mp3 file. A file that is already missing is not an error.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| UA-60 | The confirmation is an inline step on the edit page, not a browser dialog. After a delete the page goes to the list `/dictation`.                                                                                                                                                                                                                                                                                                                                                                                        |
| UA-61 | An `.mp4` video is accepted as well as an `.mp3`, up to `DICTATION_MAX_BYTES` (150 MB). Media up to 50 MB (`INLINE_MAX_BYTES`) is sent to Gemini inline; bigger media is uploaded with the Gemini Files API and referenced by its file URI. The Gemini limit for inline requests is about 100 MB after base64 encoding.                                                                                                                                                                                                  |
| UA-62 | After Gemini answers, the file uploaded with the Files API is deleted from Gemini. A failed delete is logged and does not fail the request. The file in the dictation folder keeps its extension (`.mp3` or `.mp4`).                                                                                                                                                                                                                                                                                                     |
| UA-63 | The default model is `gemini-3.5-transcribe`. A transcribe model gets no prompt and `audioTranscriptionConfig.wordTimestamp` is on; the answer's word timestamps are joined into sentences, each ending at a word with `.`, `!`, `?` (or the full-width form). The cue runs from the first word's start to the last word's end. Other models keep the prompt and the JSON answer (UA-56).                                                                                                                                |
| UA-64 | With a transcribe model, the audio is cut into pieces of 10 minutes (`CHUNK_SECONDS` = 600) with ffmpeg (`FFMPEG_PATH`), each piece is 16 kHz mono mp3, and each piece is sent inline. The start of a piece is added to its word times, so timestamps stay on the whole file's timeline. Long media no longer depends on the model keeping time over the whole file.                                                                                                                                                     |
| UA-65 | Only `https` links on `youtube.com`, `www.youtube.com`, `m.youtube.com` and `youtu.be` are accepted. `yt-dlp` supports many sites; limiting the host limits what the server fetches. Playlists are not downloaded (`--no-playlist`).                                                                                                                                                                                                                                                                                     |
| UA-66 | Only the audio is kept, as mp3 (16 kHz is used for the Gemini pieces only, UA-64). No video file is stored, so sentence playback (FR-86) plays the mp3.                                                                                                                                                                                                                                                                                                                                                                  |
| UA-67 | The default name is the video title. A name used by another dictation returns 409 (as FR-74); the admin can pass a name.                                                                                                                                                                                                                                                                                                                                                                                                 |
| UA-68 | The download uses `yt-dlp` as a local tool (`YT_DLP_PATH`, default `yt-dlp` on PATH). Download limits (10 minutes) are fixed in code. YouTube's terms restrict downloading; see OQ-28.                                                                                                                                                                                                                                                                                                                                   |
| UA-69 | The second block titled DICTATION-05 in the idea file (home site) is recorded as DICTATION-06, because DICTATION-05 is already the YouTube admin create.                                                                                                                                                                                                                                                                                                                                                                 |
| UA-70 | Preview stores nothing in the database and nothing in the dictation folder. Exception (UA-73): the audio of a YouTube preview is kept in server memory for `PREVIEW_AUDIO_TTL_SECONDS` so the modal can play it. A file preview plays from the browser's own copy and is not sent back.                                                                                                                                                                                                                                  |
| UA-71 | The public endpoints and the preview have no token and no rate limit in this release. They use the same Gemini key and quota as the admin. The limit question is OQ-29.                                                                                                                                                                                                                                                                                                                                                  |
| UA-73 | The YouTube preview audio is kept only in memory (`PREVIEW_AUDIO_TTL_SECONDS`, default 1800). It is lost on a server restart, and a multi-instance deployment would need a shared store (OQ-31).                                                                                                                                                                                                                                                                                                                         |
| UA-72 | The home dictation page is removed for now (idea change, 2026-12-11) and will be added again at `/dictation/<slug>`. When added, its path cannot clash with the static home routes (`/login`, `/signup`, `/profile`, `/activate`).                                                                                                                                                                                                                                                                                                                                           |

## 9. Open Questions

| ID    | Question                                                                                                                                                                                                       | Blocks design? |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| OQ-19 | The table has an image column, but the page has no image input. Where does the image come from: an upload on this page, a later page, or a generated image?                                                    | No             |
| OQ-20 | Answered: the admin edits the name and the subtitle (DICTATION-03, FR-84, FR-85).                                                                                                                              | No             |
| OQ-21 | Answered: `gemini-3.5-flash-lite` is accepted and is the default (UA-56).                                                                                                                                      | No             |
| OQ-22 | For long mp3 files a request may exceed the proxy or browser time limits. Should creation move to a background job with status polling?                                                                        | No             |
| OQ-23 | The list `/dictation` has no paging. Should it be paged when there are many dictations?                                                                                                                        | No             |
| OQ-24 | Answered: the edit page `/dictation/:id` is the detail page in the CMS (FR-85).                                                                                                                                | No             |
| OQ-25 | Should the sentence split keep the line breaks of the transcript, or join all lines into one text (UA-50)?                                                                                                     | No             |
| OQ-26 | Answered: clicking a sentence plays that part of the mp3 (FR-86, UA-55).                                                                                                                                       | No             |
| OQ-27 | Are the timestamps and the words accurate for real dictation files? Only one short synthetic test file was checked.                                                                                            | No             |
| OQ-28 | May the admin download these YouTube videos and keep their audio (YouTube terms of service, copyright)? The code does not check this; the feature assumes the admin has the right. Not blocking for the build. | No             |
| OQ-29 | Should the public preview and the public API have a rate limit per IP and a daily cap, because they spend Gemini quota without an account? Not blocking the build; recommended before the site is public.      | No             |
| OQ-31 | Is one server instance enough for the preview audio held in memory (UA-73), or should it move to a shared store before the site runs on several servers?                                                       | No             |
| OQ-30 | Resolved 2026-12-11: the dictation page moved to `/dictation/<slug>` (UA-72), so a slug such as `login` is allowed.                                                                                            | Resolved       |
