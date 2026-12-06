# `src/` layout

Folder grammar for Fuad CRM. Decision record: [ADR-0001](../docs/adr/0001-modularize-by-seam.md).

## Roles

| Folder | Role |
|--------|------|
| `domain/` | Contact / Activity / Note / Next action rules + store adapters |
| `features/` | Deep product modules (small barrel interface, fat implementation) |
| `pages/` | Thin route adapters: compose `app` + feature barrels |
| `app/` | Composition: router, providers, navigation helpers |
| `lib/` | Shared non-product utilities (e.g. dates, Supabase client) |

Dependency direction: **`pages` → `features` → `domain`**. `app` is used by pages and the composition root. Features do not import pages or `app` UI.

## Rules

1. **One feature folder = one seam.** Prefer model/hook + Content + `index.ts` barrel.
2. **Import features only through their barrel** (`../features/contact-detail`), not deep paths.
3. **No `features/*` → `features/*` imports.** Orchestration (invalidate index, navigate) stays in `pages/` or `app/`.
4. **Pages stay thin.** No business rules in pages beyond wiring.

Auth shell and global CSS still live at the composition root (`App.tsx` / `App.css`); that is deferred, not a counterexample.
