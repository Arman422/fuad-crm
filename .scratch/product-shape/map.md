# Wayfinder map: Fuad CRM product shape

Label: `wayfinder:map`

## Destination

A locked **product shape** for Fuad CRM: audience, pains, and domain concepts under test — clear enough to trust before a later build / capability map. This effort produces **decisions**, not shipped code or a `/to-spec` build plan.

## Notes

- Domain: small materials-business shared CRM (Iran, ~3 people, phone-first on iOS and Android).
- Skills: consult `grilling` + `domain-modeling` on every grilling ticket; keep `GLOSSARY.md` in sync when terms move.
- Tracker: local markdown under `.scratch/product-shape/` (no `docs/agents/issue-tracker.md` yet — run `/setup-matt-pocock-skills` if you want GitHub Issues instead).
- Prior Composer-store locks (stack, phone-first paste, v1 infra exclusions) are accepted as defaults unless a ticket overturns them.
- Prefer prototype tickets only when conversation cannot settle “how it should feel.”

## Decisions so far

- **Destination = product shape only**: build partition / `/to-spec` deferred to a later effort.
- **Trust prior locks lightly**: stack (TS, Vite React PWA, Supabase, Vercel), phone-first paste, and infra exclusions (native call-log sync, Share Extension, Google Calendar, Telegram bot) stand unless overturned.
- **Phone-first = iOS + Android**: teammates use both; PWA stays the delivery shape. No native per-platform apps; prior iOS-only exclusions (call-log sync, Share Extension) remain out — Android equivalents (e.g. share intent, call-log sync) are likewise out unless a later ticket pulls them in.
- **Three pains together**: exhibition capture, follow-up discipline, and shared picture — no single spine.
- **Team**: three peers, one shared pool; anyone can read/write; no roles in this shape.
- **Hypothesis under test**: shared Contact + context + next action on phones.
- **Lead / buyer status**: deferred — interesting later, not central; owner may define labels later.
- **Contact-first (shape baseline, overturned for shipping)**: person stayed primary in the map; company association was optional free text with no company page. **Shipped Company slice (2026-12-18):** first-class **Company** records, peer directory, Contact **linked to** Company — see `docs/superpowers/specs/2026-12-18-company-slice-design.md`.
- **Activity in shape**: first-class history of what happened; an Activity can carry its own note.
- **Notes**: free-form escape hatch to discover future structured needs — many **Notes** per **Contact**; at most one **Note** per **Activity**.
- **Next action**: at most one open item per Contact in this shape; natural-language *what* + soft *when* as a calendar day (Tehran civil day; persist as `date`, not a timestamp — ADR-0002); clock time in a Note if needed for now; not a multi-task list (multiple open next actions may come later after user feedback).
- **Home spine (intent, not built)**: primary “what needs doing” is an action-oriented today / tomorrow / later view; Contact list is a directory, not the main cue strip.
- [Company as optional text](./issues/01-company-as-optional-text.md): **Overturned for shipping (2026-12-18).** Was: optional free text on Contact; no company page. Now: first-class **Company**; Contacts may be **linked to** a Company; free-text column removed after migration.
- [Structured context beyond notes](./issues/02-structured-context-beyond-notes.md): no extra structured context in this shape; context = notes + activity history (+ locked company text / next action); fields may be named later in build or after feedback.
- [Call-from-CRM in the product shape](./issues/03-call-from-crm-in-shape.md): in shape — tap to dial + intentional call log as Activity; not iOS sync; flow polish later.
- [Company text as promotable seed](./issues/04-company-text-promotable.md): no promotable-seed lock at map time; **migration shipped** with the Company slice (match-or-create by name, then drop free-text).
- [Activity kinds in the product shape](./issues/05-activity-kinds-in-shape.md): optional user-set Activity label (open vocab); call/visit/message as examples; dial may prefill “call”.
- **Success check for this map**: Arman’s judgment that the shape is coherent (no mandatory external walkthrough gate).

## Not yet specified

_(none for the locked shape above — frontier clear)_

## Candidate direction (partially shipped)

Company-centered near-term slice (**Company** record, Contact **linked to**, directory) is **shipped** per approved design. Remaining parking lot (segmentation, lists, Orders, Invoices, Commodities): [`new-ideas-company-centered.md`](./new-ideas-company-centered.md).

## Out of scope

- Capability map, `/to-spec`, `/to-tickets`, and implementation of the PWA.
- Native iOS call-log sync, Share Extension, Google Calendar, Telegram capture (prior exclusions).
- Auth UX, RLS details, and module/capability build order (beyond this destination).
- Making lead/buyer status part of this shape.
- Requiring a company page in the *map* shape (shipping later added a Company peer area).
- Committing company-string promotability as a forever rule (free-text was migrated and dropped).
