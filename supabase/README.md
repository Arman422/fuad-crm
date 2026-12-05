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

`20260305000000_contacts.sql` creates the shared `contacts` table and RLS so any authenticated teammate can read/insert the same pool.
