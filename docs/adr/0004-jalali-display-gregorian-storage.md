# Jalali for display; Gregorian civil date for storage

Dates the user **sees** under the Farsi UI (Next action *when*, Activity times, and other formatted dates) render in the **Jalali** calendar with Farsi locale formatting and **Persian digits**. Persistence is unchanged: **Next action** *when* remains a Tehran civil day stored as Postgres `date` (see ADR 0002); timestamps stay as stored today. Digit helpers convert at the UI formatting edge only — they do not rewrite user-defined content (**Notes**, free-text **Labels**, names, etc.).

Display uses the platform **`Intl.DateTimeFormat`** (`fa-IR`, Persian calendar) on the existing native `Date` helpers — no date-fns/dayjs and no Jalali package in V1. A Jalali **date picker** is deferred to a separate UI issue; V1 may keep a simple Gregorian/`type="date"` input as long as displayed values are Jalali.
