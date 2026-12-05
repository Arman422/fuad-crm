-- Contact updates + many Notes per Contact (free-form context).

alter table public.contacts enable row level security;

create policy "Authenticated teammates can update contacts"
  on public.contacts
  for update
  to authenticated
  using (true)
  with check (true);

grant update on table public.contacts to authenticated;

create table public.contact_notes (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create index contact_notes_contact_id_created_at_idx
  on public.contact_notes (contact_id, created_at);

alter table public.contact_notes enable row level security;

create policy "Authenticated teammates can read contact notes"
  on public.contact_notes
  for select
  to authenticated
  using (true);

create policy "Authenticated teammates can insert contact notes"
  on public.contact_notes
  for insert
  to authenticated
  with check (true);

create policy "Authenticated teammates can update contact notes"
  on public.contact_notes
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated teammates can delete contact notes"
  on public.contact_notes
  for delete
  to authenticated
  using (true);

grant select, insert, update, delete on table public.contact_notes to authenticated;
