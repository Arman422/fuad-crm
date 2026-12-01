# Fuad CRM — HTML prototypes

Static, phone-first clickable stubs for discovery walkthroughs with the business owner. **No build step.**

## Pages

| File | Purpose |
| --- | --- |
| [`index.html`](./index.html) | Entry / hub |
| [`login.html`](./login.html) | Simple sign-in stub |
| [`contacts.html`](./contacts.html) | List + client-side search |
| [`contact-detail.html`](./contact-detail.html) | Name, phone, optional company/role, notes, follow-up, activity area |
| [`contact-form.html`](./contact-form.html) | Add / edit contact |
| [`styles.css`](./styles.css) | Shared styles |

## How to open

**Option A — open the file**

- Double-click `prototypes/index.html`, or
- From the repo root: open `prototypes/index.html` in a browser.

**Option B — serve the folder (preferred for demos)**

```bash
# from repo root
npx --yes serve prototypes
# or: python3 -m http.server 8080 --directory prototypes
```

Then open the URL printed (e.g. `http://localhost:3000` or `:8080`).

## Scope of this prototype

- **In:** contacts, search, notes-first detail, optional lead/customer soft status, follow-up date, light activity/history area.
- **Out:** call log, Telegram, calendar, live Supabase, real auth.

Shared CSS keeps the files few and readable. Sample content is fictional.
