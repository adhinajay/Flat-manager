-- Run once in Supabase → SQL Editor (after update-3).
-- All owner logins share ONE set of data, belonging to the main owner.

-- Which data set I belong to: the main owner's id (main owner = myself)
create or replace function public.my_org() returns uuid
language sql stable security definer set search_path = public as $$
  select coalesce((select owner_id from profiles where id = auth.uid()), auth.uid())
$$;

-- New rows go to the shared data set
alter table units    alter column owner_id set default public.my_org();
alter table tenants  alter column owner_id set default public.my_org();
alter table payments alter column owner_id set default public.my_org();

drop policy if exists "own units" on units;
drop policy if exists "own tenants" on tenants;
drop policy if exists "own payments" on payments;
create policy "own units" on units for all
  using (owner_id = public.my_org() and not public.is_caretaker())
  with check (owner_id = public.my_org() and not public.is_caretaker());
create policy "own tenants" on tenants for all
  using (owner_id = public.my_org() and not public.is_caretaker())
  with check (owner_id = public.my_org() and not public.is_caretaker());
create policy "own payments" on payments for all
  using (owner_id = public.my_org() and not public.is_caretaker())
  with check (owner_id = public.my_org() and not public.is_caretaker());

drop policy if exists "see own and my caretakers" on profiles;
create policy "see own and my caretakers" on profiles for select
  using (id = auth.uid() or owner_id = public.my_org() or id = public.my_org());

notify pgrst, 'reload schema';
