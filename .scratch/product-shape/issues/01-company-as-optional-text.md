# 01: Company as optional text

Type: grilling  
Status: resolved  
Blocked by: None

## Question

Should the product shape keep **Company** as an optional free-text field on a **Contact** for now (no company page, at most one association, organize into real Company records later), or do we need a first-class **Company** in this shape already?

### Working assumption to confirm or overturn

Optional text on the Contact; contact-first; people may have no company; multiple people may share the same typed name without a shared Company record yet.

### Pressure points

- They already think in “who at which company.”
- They have not asked for a company page.
- Exhibition contacts often have no company yet.

## Answer

**Keep Company as optional free text on Contact** for this product shape.

- No first-class **Company** record and no company page in this shape.
- At most one company string per **Contact**; blank is fine (exhibition / early contacts).
- Same typed name across contacts is not a shared **Company** — organizing into real companies is later.
- “Who at which company” for this shape means read/search that text on contacts, not a people-at-company place.

Confirmed in grilling (Q1 + Q2 accepted; shared understanding locked).
