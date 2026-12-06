# `features/`

Deep product modules. Each folder is one seam with a barrel (`index.ts`) as its public interface.

- Import only via `features/<name>` (the barrel).
- Do not import other features from here — cross-seam work belongs in `pages/` or `app/`.
- Depend on `domain/` and `lib/` as needed.

See [src/README.md](../README.md) and [ADR-0001](../../docs/adr/0001-modularize-by-seam.md).
