# Modularize by seam (features + thin pages)

We organize UI product code around **deep modules** at clear seams, not around a React tree or a technical layer cake.

## Decision

- **`src/domain/`** — Contact / Company / Activity / Note / Next action rules and `ContactStore` adapters (Company persistence lives on the same store for now).
- **`src/features/<name>/`** — one deep product module per seam: small public interface (barrel `index.ts`), fat implementation. Callers import only from the barrel.
- **`src/pages/`** — thin route adapters: wire router, CRM, React Query, and feature barrels. Keep them.
- **`src/app/`** — composition only (router, providers, path/navigation helpers).
- **`features/*` must not import other `features/*`.** Cross-seam work (e.g. invalidate contacts-index after create/detail) lives in `pages/` or `app/`.

## Considered options

- **Layer cake only** (`components/`, `hooks/`, `services/`) — rejected: relocates shallow UI without a deep interface.
- **Feature → feature imports** — rejected: list-cache policy leaks into detail/create; locality breaks.
- **Mount features from the router, delete `pages/`** — rejected for now: route params and invalidation orchestration stay out of feature folders.
- **One mega `features/contacts/`** — rejected: list, create, and detail are separate seams with separate interfaces.

Working map for agents and humans: `src/README.md`.
