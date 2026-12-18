# New ideas: company-centered CRM

Status: **ideas / direction** — capture what we want; nothing here is locked out or locked in as final product shape. Iterate in place as thinking sharpens.

Captured: brainstorming session (2026-12-14 → 2026-12-15); language grilling 2026-12-18. Related baseline: [`map.md`](./map.md). Root `GLOSSARY.md` now defines first-class **Company** (Contact link). This note holds slice decisions and parked later work beyond the glossary.

---

## Intent

Move from a Contact-first phone book toward a **company-centered** commercial CRM: **Companies** are real records; **Contacts** may be **linked to** them; commercial work (**Order**, **Invoice**) hangs off **Companies**. **Contacts** remain first-class people — including people not yet linked to a **Company**.

Parts of that vision can ship in later iterations. **Near-term concern:** add the **Company** entity and link it to **Contacts**. Segmentation, lists, **Orders**, **Invoices**, **Commodities**, and pre-invoice / price-inquiry style work stay parked below so they are not forgotten or locked out.

---

## Company (near-term slice)

**Want:** promote **Company** to a first-class entity. A **Contact** may be **linked to** a **Company** (optional).

**Settled so far (working, not locked forever):**

- **Contacts** **may** exist with **no** **Company** (exhibition / early capture still fine).
- A **Contact** may be **linked to** zero or more **Companies** in the model (do not block multi-Company people). **Near-term UI:** at most one **Company** per **Contact**; temporary product lock, not a forever rule.
- Domain phrase for the Contact–Company relationship: **linked to**.
- First-slice **Company** fields: **name** is enough to create the record (plus link/list/detail surfaces). **Tax ID** appears as an optional field on create/edit early; required later only when issuing an **Invoice**. Other dossier fields later as needed.
- When **Orders** exist, an **Order** is **for a Company** — not for a lone **Contact**. (**Orders** themselves are later; this is the rule we expect when they land.)
- Today’s free-text `company` on **Contact** stops being source of truth: migrate non-empty values into **Company** records (match-or-create by name), **link** the **Contact**, clean duplicate names later if needed.
- **Activities** and **Next actions** stay Contact-scoped in the first slice; no Company-view aggregation yet.

**Still open for the Company slice:**

- Which other optional fields (address, notes, …) appear on create/edit how soon after name + optional tax ID.
- Surfaces detail: **Company** list, **Company** detail (people linked to the **Company**), create/edit flows.

**This slice is not:** segmentation, work lists, **Invoices**, **Commodities**, or pre-invoice / price inquiry — those are recorded below so they are not forgotten.

---

## Want later (not deferred as “out”)

Nothing below is rejected. Order and detail TBD; park so we remember.

### Segmentation / tags

- Group **Contacts** and **Companies** by tags.
- Tags may behave like a **funnel** (ordered stages that come after one another).
- Probably **separate tag lists / vocabularies** per entity type (**Contacts** vs **Companies**).
- Earlier product shape had deferred “lead / buyer status”; this may absorb or replace that idea.

### Lists / tasks (batch outreach)

- User creates a **list** by selecting **Contacts** (via segmentation, **Company**, filters, …).
- Track **Activities** against people on that list.
- Distinct from today’s single open **Next action** per **Contact** / cross-contact Follow-ups queue — relationship TBD when this is designed.

### Orders and Invoices

- **Order** and **Invoice** are both in scope later; commercial documents made **to/for Companies**.
- **Invoice** hangs off **Order** (billing document for an **Order**; details TBD).
- Issuing an **Invoice** will need the **Company**’s tax ID (even if tax ID was optional when the **Company** was created).
- Reinforces company-centered model; implies **Company** must exist before (or as part of) creating an **Order**.
- Line items / status — undefined for now; likely reference **Commodities** when both exist.

### Pre-invoice and price inquiry (two different things)

- Users of the system know the **artifact** as **pre-invoice**.
- **Price inquiry** is an **action** (asking about a **Commodity** / pricing); not the same thing as the artifact.
- A price inquiry **may or may not** lead to an **Order**; a pre-invoice is order-related but **not** assumed to be a child/lifecycle state of **Order**. Connection shape open.
- Documented here only until a commercial design pass; **not** in `GLOSSARY.md` yet.

### Commodities

- **First:** sellable catalog — **Commodities** the business already has / offers (nothing like this exists in code today).
- **Later:** **Commodities** we **don’t** have but **want** to have (wishlist / sourcing interest) — same universe, different status or list; shape TBD.
- Open: units, grades, pricing; per-**Company** interest (“this **Company** buys X”); how wishlist differs from catalog in the UI.
- Natural later join: **Order** line items → **Commodities**. Thin named catalog can ship before **Orders**.

---

## Explicit non-locks

- Do **not** treat postponed items as out-of-scope forever.
- Do **not** treat “settled so far” as ADR-level until a design pass locks them.
- Prior map “optional company text / no company page” baseline is **overturned for shipping** (2026-12-18 Company slice): first-class **Company**, Contact **linked to**, free-text migrated and dropped. See `map.md` and `docs/superpowers/specs/2026-12-18-company-slice-design.md`.

---

## Next conversation focus

Near-term Company directory + Contact link + free-text cutover are shipped. Pull from “want later” (tags, lists, Orders, Invoices, Commodities) only when ready for the next design/build slice.
