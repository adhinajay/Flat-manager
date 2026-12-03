-- Run once in Supabase → SQL Editor.
-- Every owner has the same full access. Caretakers: read-only, only their assigned units.

create or replace function public.is_caretaker() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'caretaker')
$$;

alter table units    alter column owner_id set default auth.uid();
alter table tenants  alter column owner_id set default auth.uid();
alter table payments alter column owner_id set default auth.uid();

drop policy if exists "own units" on units;
drop policy if exists "own tenants" on tenants;
drop policy if exists "own payments" on payments;
create policy "own units"    on units    for all using (not public.is_caretaker()) with check (not public.is_caretaker());
create policy "own tenants"  on tenants  for all using (not public.is_caretaker()) with check (not public.is_caretaker());
create policy "own payments" on payments for all using (not public.is_caretaker()) with check (not public.is_caretaker());

drop policy if exists "see own and my caretakers" on profiles;
create policy "see own and my caretakers" on profiles for select
  using (id = auth.uid() or not public.is_caretaker());

update profiles set owner_id = null;
notify pgrst, 'reload schema';
