-- Cut over free-text contacts.company into linked Companies, then drop the column.
-- Match key: lower(trim(name)). Near-duplicates that do not match stay separate.

do $$
declare
  r record;
  matched_id uuid;
  created_id uuid;
  trimmed text;
begin
  for r in
    select id, company, company_id
    from public.contacts
    where company_id is null
      and length(trim(company)) > 0
  loop
    trimmed := trim(r.company);

    select c.id into matched_id
    from public.companies c
    where lower(trim(c.name)) = lower(trimmed)
    order by c.created_at asc
    limit 1;

    if matched_id is null then
      insert into public.companies (name)
      values (trimmed)
      returning id into created_id;
      matched_id := created_id;
    end if;

    update public.contacts
    set company_id = matched_id
    where id = r.id;
  end loop;
end $$;

alter table public.contacts drop column company;
