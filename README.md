# Fuad CRM

Small shared CRM for a materials business team (2–3 people, iPhone-first): contacts, notes, and follow-ups.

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

Minimal React shell today:

1. Login stub
2. Contacts list + search stub (sample data)

Clickable discovery walkthroughs for demos with the business owner live under [`prototypes/`](./prototypes/) (static HTML, no build).

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck + production build + PWA assets |
| `npm run preview` | Serve `dist/` |
| `npm run lint` | Oxlint |
