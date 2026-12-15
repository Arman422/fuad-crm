# New ideas: company-centered CRM

Status: **ideas / direction** — capture what we want; nothing here is locked out or locked in as final product shape. Iterate in place as thinking sharpens.

Captured: brainstorming session (2026-12-14 → 2026-12-15). Related baseline: [`map.md`](./map.md) and root `GLOSSARY.md` (Company today = optional free text on Contact). This note is the bridge toward a first-class Company.

---

## Intent

Move from a Contact-first phone book toward a **company-centered** commercial CRM: organizations are real records; people relate to them; commercial work (orders) hangs off companies. Contacts remain first-class people — including people not yet tied to a firm.

Parts of that vision can ship in later iterations. **Near-term concern:** add the Company entity and connect it to Contacts. Segmentation, lists, orders, and commodities stay parked below so they are not forgotten or locked out.

---

## Company (near-term slice)

**Want:** promote **Company** to a first-class entity. Contacts can connect to a Company.

**Settled so far (working, not locked forever):**

- Contacts **may** exist with **no** company (exhibition / early capture still fine).
- When **orders** exist, an order is **for a company** — not for a lone contact. (Orders themselves are later; this is the rule we expect when they land.)

**Still open for the Company slice:**

- Fields on a Company beyond a name (address, tax id, notes, …).
- At most one company per contact vs many (leaning toward at most one unless real work needs multi-company people).
- Surfaces: company list, company detail (people at company), create/edit flows.
- What happens to today’s free-text `company` string on Contact (replace, migrate, ignore).
- Whether Activities / Next actions stay Contact-only or also appear in a company view.

**This slice is not:** segmentation, work lists, invoices, or commodities — those are recorded below so they are not forgotten.

---

## Want later (not deferred as “out”)

Nothing below is rejected. Order and detail TBD; park so we remember.

### Segmentation / tags

- Group **individuals** and **companies** by tags.
- Tags may behave like a **funnel** (ordered stages that come after one another).
- Probably **separate tag lists / vocabularies** per entity type (contacts vs companies).
- Earlier product shape had deferred “lead / buyer status”; this may absorb or replace that idea.

### Lists / tasks (batch outreach)

- User creates a **list** by selecting contacts (via segmentation, company, filters, …).
- Track **interactions** against people on that list.
- Distinct from today’s single open **Next action** per Contact / cross-contact Follow-ups queue — relationship TBD when this is designed.

### Orders (invoices / pre-invoices)

- Commercial documents made **to/for companies**.
- Reinforces company-centered model; implies Company must exist before (or as part of) creating an order.
- Line items / status — undefined for now; likely reference **Commodities** when both exist.

### Commodities (materials)

- **First:** sellable catalog — materials the business already has / offers (nothing like this exists in code today).
- **Later:** materials we **don’t** have but **want** to have (wishlist / sourcing interest) — same universe of “materials,” different status or list; shape TBD.
- Open: units, grades, pricing; per-company interest (“this client buys X”); how wishlist differs from catalog in the UI.
- Natural later join: order line items → commodities. Thin named catalog can ship before orders.

---

## Explicit non-locks

- Do **not** treat postponed items as out-of-scope forever.
- Do **not** treat “settled so far” as ADR-level until a design pass locks them.
- Prior map decisions (optional company text, no company page) are the **current shipped/shape baseline**; this document is the candidate direction to replace them for Company.

---

## Next conversation focus

Nail the **Company entity + Contact connection** enough to write a short design, then plan/build that slice. Pull from “want later” only when it changes how Company must be modeled now.
