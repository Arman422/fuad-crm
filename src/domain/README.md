# `domain/`

Contact / Activity / Note / Next action types and rules (`createCrm`), plus `ContactStore` adapters (`createMemoryStore`, `createSupabaseStore`).

UI features and pages depend on this folder; it must not import `features/`, `pages/`, or React.

See [src/README.md](../README.md), root [GLOSSARY.md](../../GLOSSARY.md), and [ADR-0001](../../docs/adr/0001-modularize-by-seam.md).
