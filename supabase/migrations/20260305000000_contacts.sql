-- Shared Contact pool for signed-in teammates (admin-provisioned Auth users).
-- Public signup stays disabled in the Supabase Auth dashboard; this schema
-- only grants access to already-authenticated users.

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  company text not null default '',
  created_at timestamptz not null default now()
);

alter table public.contacts enable row level security;

create policy "Authenticated teammates can read contacts"
  on public.contacts
  for select
  to authenticated
  using (true);

create policy "Authenticated teammates can insert contacts"
  on public.contacts
  for insert
  to authenticated
  with check (true);
