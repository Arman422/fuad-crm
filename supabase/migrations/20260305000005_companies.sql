-- First-class Company records (shared pool, authenticated teammates).
-- Contact linking lands in a later migration; free-text contacts.company stays for now.

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tax_id text not null default '',
  address text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.companies enable row level security;

create policy "Authenticated teammates can read companies"
  on public.companies
  for select
  to authenticated
  using (true);

create policy "Authenticated teammates can insert companies"
  on public.companies
  for insert
  to authenticated
  with check (true);

create policy "Authenticated teammates can update companies"
  on public.companies
  for update
  to authenticated
  using (true)
  with check (true);

grant select, insert, update on table public.companies to authenticated;
