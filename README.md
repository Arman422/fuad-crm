# Fuad CRM

Small shared CRM for a materials business team (2–3 people, phone-first on iOS and Android): contacts, notes, and follow-ups.

## Stack

- **TypeScript**
- **Vite + React** as an installable **PWA** (`vite-plugin-pwa`)
- **Supabase** — Postgres, Auth, RLS (wired via env placeholders; not required to build)
- **Vercel** — intended frontend host

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build    # production build (works without Supabase env)
npm run preview  # preview the build
```

## Supabase env

Copy `.env.example` to `.env` when you have a project:

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |

Leave them empty for UI-only work. The app shell shows an “Offline stub” badge and never requires a live Supabase project to `dev` or `build`.

Do not commit secrets. Keep real values in a local `.env` (gitignored) and only commit `.env.example`.

## App shell

Phone-first PWA backed by the shared CRM domain API:

1. Sign in (admin-provisioned Supabase accounts only — no public signup)
2. Shared Contacts list + search (name, phone, company text)
3. Add Contact (name + phone; optional company text)

Apply `supabase/migrations` and provision users as described in [`supabase/README.md`](./supabase/README.md).

## Tests

```bash
npm test           # Vitest — domain API seam
npm run typecheck  # tsc project references
```

## Discovery prototypes (static HTML)

Clickable multi-page walkthrough matching the v1 screens lives in [`prototypes/`](./prototypes/) (source of truth). A predev/prebuild script copies it to `public/prototypes/` so Vite and Vercel serve the same paths.

| Local | Production (Vercel) |
| --- | --- |
| `http://localhost:5173/prototypes/` after `npm run dev` | `https://<deployment>/prototypes/` |

Screens: login → contacts (search) → contact detail (notes, follow-up, activity, call + log) → add/edit contact. See [`prototypes/README.md`](./prototypes/README.md).

```bash
npm run sync:prototypes   # copy prototypes/ → public/prototypes/
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run sync:prototypes` | Copy `prototypes/` → `public/prototypes/` |
| `npm run dev` | Sync prototypes, then Vite dev server |
| `npm run build` | Sync prototypes, typecheck, production build + PWA assets |
| `npm run preview` | Serve `dist/` |
| `npm run lint` | Oxlint |
| `npm test` | Vitest domain API tests |
| `npm run typecheck` | TypeScript project build check |
