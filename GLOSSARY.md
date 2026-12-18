# Fuad CRM

Shared contact and follow-up language for a small materials-business team (~3 people, phone-first on iOS and Android). Product UI is Farsi-primary (see ADRs 0003–0004); this glossary stays the domain vocabulary, not the UI string catalog.

## Language

**Contact**:
A person the team wants to remember — typically reachable by phone. May be linked to a **Company**.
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
An open “something to do” for a **Contact**: natural-language *what* plus a soft *when* — on or by a **calendar day** (team lives in Tehran; that civil day is what people mean). The team commonly *names* that day in the Jalali calendar; persistence stays a civil `date`, not a timestamp. Clock time is not a field; if it matters, put it in a **Note** for now. At most one open **Next action** per **Contact**; reopen if real use needs several.
_Avoid_: Task list, follow-ups (plural), reminder (as the domain name); due timestamp / appointment time (as the meaning of *when*)

**Company**:
An organization tracked as its own record. A **Contact** may be linked to a **Company** (optional; none required).
_Avoid_: Account, organization, firm, client (as the domain noun); free-text company string on **Contact**
