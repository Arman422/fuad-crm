-- Open Next actions on a Contact (what + when).
-- No unique(contact_id): one-open is a domain rule so multiple open later stays possible.

create table public.next_actions (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts (id) on delete cascade,
  what text not null,
  due_on date not null,
  created_at timestamptz not null default now()
);

create index next_actions_contact_id_due_on_idx
  on public.next_actions (contact_id, due_on);

alter table public.next_actions enable row level security;

create policy "Authenticated teammates can read next actions"
  on public.next_actions
  for select
  to authenticated
  using (true);

create policy "Authenticated teammates can insert next actions"
  on public.next_actions
  for insert
  to authenticated
  with check (true);

create policy "Authenticated teammates can update next actions"
  on public.next_actions
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated teammates can delete next actions"
  on public.next_actions
  for delete
  to authenticated
  using (true);

grant select, insert, update, delete on table public.next_actions to authenticated;
