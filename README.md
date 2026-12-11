# slow english

A small project made of three applications and a shared specification:

| Folder | What it is | Port |
| ------ | ---------- | ---- |
| `backend/` | REST API (Express, TypeScript, Prisma, MySQL) | 4000 |
| `cms/` | Admin CMS (Next.js): Dashboard and admin sign-in | 3001 |
| `home/` | Public home site (Next.js) with sign-up, log-in and activation | 3000 |
| `docs/` | Specification, backlog and requirement files (`docs/spec/`, `docs/backlog/`) | |
| `ideas/` | The idea files each feature started from | |

## Quick start

Each application has its own `package.json`. Run the backend first, because the other two call it.

```bash
# 1. Backend (needs MySQL; see backend/README.md)
cd backend
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
npm install
npm run db:migrate
npm run db:seed               # optional: first admin, needs ADMIN_EMAIL and ADMIN_PASSWORD in .env
npm run dev                   # http://localhost:4000

# 2. CMS
cd ../cms
npm install
npm run dev                   # http://localhost:3001  (sign in at /login)

# 3. Home site
cd ../home
npm install
npm run dev                   # http://localhost:3000
```

Each app's README has the full commands: [backend](backend/README.md), [cms](cms/README.md), [home](home/README.md).

## Specification

Start with [`docs/spec/product-requirements.md`](docs/spec/product-requirements.md). The feature specs are listed there under "Feature specs". The work plan and its status are in [`docs/backlog/backlog.md`](docs/backlog/backlog.md).
