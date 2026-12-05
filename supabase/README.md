# Supabase setup (shared pool)

## Auth (admin-provisioned only)

1. In the Supabase dashboard → **Authentication** → **Providers**, keep Email enabled.
2. Disable public signup: **Authentication** → **Providers** → Email → turn off **Enable sign ups** (or the equivalent “allow new users to sign up” toggle for your project version).
3. Invite or create the ~3 teammate users under **Authentication** → **Users** (admin-provisioned). Do not expose a signup form in the app.

## Schema

Apply migrations in `migrations/` (SQL editor, CLI, or linked project):

```bash
# example with Supabase CLI, if you use it
supabase db push
```

Migrations under `migrations/` create the shared `contacts` table, `contact_notes` (many Notes per Contact), `activities` (append-only history with optional free-form label and note), and `next_actions` (open Next action what + when per Contact; one-open is a domain rule, not a unique constraint), grant `authenticated` access, and add RLS so any signed-in teammate shares the same pool.
