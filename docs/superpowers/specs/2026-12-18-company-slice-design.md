# Company slice — design

**Status:** shipped (directory #21, link #22, free-text cutover #23 — 2026-12-18)  
**Date:** 2026-12-18  
**Context:** Candidate direction in [`.scratch/product-shape/new-ideas-company-centered.md`](../../../.scratch/product-shape/new-ideas-company-centered.md); glossary already defines first-class **Company**. This design locks the near-term build slice and overturns the map’s “company as optional text / no company page” baseline for shipping work.

---

## Intent and why

Move Fuad CRM from Contact-first free-text “company” toward a **company-centered** commercial CRM, starting with the smallest useful cut: **Company** is a real record the team can create, find, edit, and **link** people to.

**Why this slice now:** the team wants the entity and concrete examples in the system, with search and Contact linking, without waiting for Orders, Invoices, tags, or lists. Later commercial work hangs off **Companies**; establishing the record and the Contact link now avoids redoing Contact association later.

---

## Goals

- First-class **Company** records (not free text on **Contact**).
- Create and edit **Companies** with the same field set.
- Searchable **Company** list; open a **Company** detail that shows dossier fields and **linked Contacts**.
- A **Contact** may be **linked to** a **Company** (optional). Near-term UI: at most one **Company** per **Contact**.
- Migrate existing non-empty `contacts.company` text into **Company** records (match-or-create by name) and link those **Contacts**; free-text stops being source of truth.
- Keep **Activities** and **Next actions** Contact-scoped (no Company aggregation).

## Non-goals

- Segmentation / tags, work lists, **Orders**, **Invoices**, pre-invoice / price inquiry, **Commodities**.
- Multi-Company UI for a single **Contact** (model may allow more later; UI does not in this slice).
- Company-scoped activity / next-action views.
- Fancy dossier beyond the fields below (e.g. multiple addresses, attachments).

## Anti-goals

- Shipping a Company directory that Contacts cannot link to (orphan records).
- Leaving free-text `company` as a parallel source of truth after migration.
- Pulling parked commercial features into this slice “while we’re there.”

---

## Constraints

- Stack and seams stay as today: TypeScript, Vite React PWA, Supabase, Vercel; `domain` / `features` / thin `pages` / `app` (ADR-0001). Features do not import other features.
- Shared pool, authenticated teammates, Farsi-primary UI (existing ADRs).
- Domain phrase for the relationship: **linked to** (see root `GLOSSARY.md`).
- Small DB / few users — migration can be straightforward; duplicate name cleanup can be manual later if needed.
- Phone-first; Company surfaces should be usable on mobile like Contacts.

---

## Approaches considered

### A — Peer directory (chosen)

**Companies** as a first-class area parallel to **Contacts**: searchable list → detail (fields + linked people) → create/edit. Contact create/edit replaces free-text with pick-or-create (UI: at most one). Migrate strings, then drop text as source of truth.

**Trade-off:** More surface area in one slice; search and linking are both first-class.

### B — Contact-anchored

Same data model, but Company create mostly happens while editing a Contact; Company list/search is a thin finder.

**Trade-off:** Less nav; “create examples” and “search companies” feel secondary. Rejected for this slice.

### C — Same end state, two merges

Searchable Company CRUD first, then Contact linking + migration.

**Trade-off:** Smaller diffs; briefly orphan Companies. Rejected in favor of one coherent cut (A).

**Chosen:** A.

---

## Product shape (decided)

### Company fields (create and edit share the same form)

| Field | Required | Notes |
|-------|----------|--------|
| **name** | yes | Enough to create the record |
| **tax ID** | no | Optional early; later invoicing will need it |
| **address** | no | Free-form text for this slice |
| **notes** | no | Free-form text on the Company |

### Surfaces

1. **Company list** — searchable (name at minimum; builder may include other simple fields if cheap). Entry point in the app shell alongside Contacts (exact nav chrome left to builder).
2. **Company detail** — shows fields above + people **linked to** this Company (navigate to Contact detail). Edit from here.
3. **Company create / edit** — same fields; create reachable from the list (and from Contact link flow when picking/creating).
4. **Contact create / edit** — replace free-text company with optional **linked to** Company: pick existing or create new; clear/unlink allowed. UI enforces at most one Company per Contact.

### Linking and model

- Domain: a Contact **may** be **linked to** zero or more Companies later; **this slice UI** locks to at most one.
- Builder chooses persistence that supports the UI now and does not block multi-link later (e.g. nullable `company_id` on `contacts` is fine for V1; a link table is also fine if preferred — see builder calls below).
- When **Orders** exist later, an **Order** is **for a Company** — not modeled in this slice, but do not design Contact-only commercial attachment.

### Migration

- For each Contact with non-empty trimmed `company` text: find or create a Company by name (case/whitespace normalization left to builder), link the Contact, then remove reliance on the text column (drop column or stop reading/writing it — builder call; prefer one source of truth).
- Duplicate near-names are acceptable for now; no merge UI in this slice.

### Out of scope but remembered

Parked in the ideas note: tags/segmentation, lists, Orders/Invoices, pre-invoice vs price inquiry, Commodities. Do not implement here.

---

## What’s left to the builder

- Exact Supabase schema (companies table columns/types; FK vs junction; RLS/grants mirroring contacts).
- Whether to drop `contacts.company` in the same migration vs deprecate then drop.
- Search matching rules (prefix vs contains; which fields).
- Nav placement and route paths (`/companies`, etc.).
- Pick-or-create UX details on Contact forms (inline create modal vs navigate to create).
- Feature folder split (e.g. `companies-index`, `company-detail`, `create-company` mirroring contacts).
- Domain API shape on `Crm` / stores; glossary/ADR touch-ups if language locks need recording beyond this doc.
- Tests following existing TDD patterns for domain and features.
- i18n strings (Farsi-primary).

---

## Success check

A teammate can create Companies with name (+ optional tax ID, address, notes), find them via search, open detail and see linked people, link/unlink a Contact from Contact create/edit, and existing free-text companies have become real linked Companies. No Orders/tags/lists in the build.
