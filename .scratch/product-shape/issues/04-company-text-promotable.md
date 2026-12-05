# 04: Company text as promotable seed

Type: grilling  
Status: resolved  
Blocked by: 01

## Question

Now that **Company** is locked as optional free text on a **Contact** with “organize into real companies later,” does this product shape **commit** that those strings are promotable seeds for future **Company** records (continuity matters), or is migration / continuity a build-later concern **outside** this shape?

## Answer

**Migration / continuity is outside this product shape.**

- Do not commit that company strings are promotable seeds or that continuity is guaranteed.
- “Organize into real companies later” remains a later concern; that effort decides whether/how text carries over.
- Rationale locked in grilling: DB will be small and users few, so migrating if necessary is acceptable.

Confirmed in grilling (Q1 accepted; shared understanding locked).
