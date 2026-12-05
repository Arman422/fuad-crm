-- Table privileges for the Data API roles (RLS still decides which rows).
grant select, insert on table public.contacts to authenticated;
