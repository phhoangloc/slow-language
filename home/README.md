# slow language — home (`home/`)

The public home site of "slow language". Next.js (App Router), TypeScript and Tailwind CSS. The layout and components follow the Claude Design project "Slow English". The site reads the backend URL from `.env.local` and runs on port **3000**.

In this release the site has the header, footer and theme toggle, and on `/` the create area (YouTube link, file upload, a preview that is not saved) and no list of saved dictations. The saved-dictation page `/dictation/<slug>` is removed for now and will be added again later. Other pages (writing, video, archive, sign-in) are not built yet; see `docs/spec/product-requirements.md` OQ-08 to OQ-10.

## Setup

```bash
cd home
cp .env.example .env.local    # Windows PowerShell: Copy-Item .env.example .env.local
npm install
```

`.env.local` (git-ignored):

```text
NEXT_PUBLIC_API_URL=http://localhost:4000
```

`NEXT_PUBLIC_API_URL` is the only variable the app reads, and it is exposed to the browser, so it must not hold a secret.

## Run

| Command                                   | What it does                                          |
| ----------------------------------------- | ----------------------------------------------------- |
| `npm run dev`                             | Development server at http://localhost:3000           |
| `npm run build`                           | Production build (type-checks and lints)              |
| `npm start`                               | Serves the built app on port 3000 (run `build` first) |
| `npm run lint`                            | ESLint                                                |
| `npm run typecheck`                       | TypeScript check without emitting files               |
| `npm run format` / `npm run format:check` | Prettier write / check                                |
| `npm test`                                | Vitest unit tests (API client and config)             |

The home page makes no backend call in this release, so it runs without the backend. To use the API client, start the backend (`cd backend && npm run dev`, port 4000). The origin `http://localhost:3000` is in the backend's default `CORS_ORIGIN`.

## Structure

```text
src/
├── app/            layout (fonts, header, footer), globals.css (design tokens), page.tsx (home), dictation/[slug]/ (one saved dictation)
├── components/
│   ├── layout/     site-header, site-footer, theme-toggle (client component)
│   ├── dictation/  create-panel (link, file, preview), dictation-view, sentence-modal, sentence-list
│   ├── home/       hero, content-empty
│   └── ui/         button, card, badge, wordmark
├── lib/
│   ├── api/        client (apiRequest, ApiError, upload with progress), health (getHealth), dictation
│   ├── dictation/  cues (WebVTT sentences), messages
│   └── config/     env (reads NEXT_PUBLIC_API_URL)
└── types/          api (envelope and health types)
tests/              api-client.test.ts, env.test.ts, dictation-messages.test.ts, dictation-cues.test.ts
```

After a create, the created name opens a modal with the sentences; each sentence has a play icon (FR-97, FR-98). A YouTube preview plays from the server copy `audioUrl`, a file preview from the browser copy.

The home page has a dictation area (DICTATION-06): create a subtitle from a YouTube link or an mp3/mp4 file without saving it, and no list of saved dictations. The saved-dictation page `/dictation/<slug>` is removed for now and will be added again later.

Design tokens (colours for the light and dark theme, font stacks, radii) are defined once in `src/app/globals.css`. The theme toggle sets `data-theme` on `<html>`; the dark values override the same tokens. Components use token classes, not hex values.

Only `src/lib/api/` calls the backend, and only `src/lib/config/` reads `process.env`.

For the full conventions and the spec, see `docs/spec/development-guidelines.md` §12 and `docs/spec/architecture.md` §12.
