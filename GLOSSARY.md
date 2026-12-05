# Fuad CRM

Shared contact and follow-up language for a small materials-business team (~3 people, phone-first on iOS and Android).

## Language

**Contact**:
A person the team wants to remember — typically reachable by phone. May optionally name a company in free text.
_Avoid_: Customer (as the primary noun), lead (as the primary noun), account

**Activity**:
Something that happened with or about a **Contact**. May carry an optional user-set **label** (open vocabulary; call, visit, and message are common examples, not a fixed enum) and its own **Note**.
_Avoid_: Event, interaction log (as the domain name); Activity kind (as a closed product enum)

**Label** (on **Activity**):
A short user-set word or phrase naming what kind of thing happened. Optional; not a fixed list.
_Avoid_: Type, category, enum (as the domain name)

**Note**:
Free-form text used to capture context before the team knows which fields to structure. A **Contact** may have many **Notes**. An **Activity** may carry at most one **Note**.
_Avoid_: Comment, memo, description (as the domain name)

**Next action**:
An open “something to do” for a **Contact**: natural-language *what* plus a *when* (on or by a date). This shape allows at most one open **Next action** per **Contact**; multiple may come later.
_Avoid_: Task list, follow-ups (plural), reminder (as the domain name)

**Company**:
Optional free text on a **Contact** naming the organization they relate to — not a first-class record with its own page. Same typed name across contacts is not a shared company; organizing into real company records is later.
_Avoid_: Account, org entity (until a later decision promotes it)
