-- Contact may be linked to at most one Company (nullable FK).
-- Free-text contacts.company remains until the cutover migration.

alter table public.contacts
  add column company_id uuid references public.companies (id) on delete set null;

create index contacts_company_id_idx on public.contacts (company_id);
