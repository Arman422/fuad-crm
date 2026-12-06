# Farsi-primary UI with locale catalogs and separable direction

The product UI is **Farsi-primary** for an Iranian team. User-facing chrome and fixed product vocabulary live in per-locale JSON catalogs (`en` sourced from today’s English copy, `fa` as the translated catalog) behind **i18next + react-i18next**, with feature-namespaced keys. V1 locks the active language to Farsi and does not offer an in-app language switch; the English catalog still ships so switching can land later without another extraction.

**Language** and **direction** are two independent settings. Each language carries a **default direction** (`fa` → RTL, `en` → LTR); setting the language applies that default, and direction can still be overridden afterward without changing language. The document `lang` / `dir` follow those settings. UI typeface for Farsi is **Vazir**. Prototypes stay out of scope.
