-- Activity history on a Contact: occurred-at, optional free-form label, optional note.

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts (id) on delete cascade,
  occurred_at timestamptz not null,
  label text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);

create index activities_contact_id_occurred_at_idx
  on public.activities (contact_id, occurred_at);

alter table public.activities enable row level security;

create policy "Authenticated teammates can read activities"
  on public.activities
  for select
  to authenticated
  using (true);

create policy "Authenticated teammates can insert activities"
  on public.activities
  for insert
  to authenticated
  with check (true);

grant select, insert on table public.activities to authenticated;
