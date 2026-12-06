# Next action *when* is a calendar day (`date`), not a timestamp

**Next action** *when* means a soft deadline — on or by a **civil day**. The team is in Tehran; that local civil day is what people mean. Persist it as Postgres `date` (`due_on`), not `timestamptz`.

We considered storing a timestamp “under the hood” for flexibility or timezone hygiene. Rejected: a timestamp invents a fake instant and a hidden convention (which instant is “that day?”), while every today/tomorrow/later query still needs Tehran calendar arithmetic. `date` matches the domain; clock time, when it matters, stays in a **Note** for now — not on **Next action**.

One open **Next action** per **Contact** stays until real use says otherwise. See `GLOSSARY.md`.
