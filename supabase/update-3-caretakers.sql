-- Run once in Supabase → SQL Editor. Adds caretaker logins (read-only, assigned units only).

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'caretaker')),
  full_name text,
  owner_id uuid references auth.users(id) on delete cascade   -- for caretakers: the owner they work for
);
alter table profiles enable row level security;
drop policy if exists "see own and my caretakers" on profiles;
create policy "see own and my caretakers" on profiles for select using (id = auth.uid() or owner_id = auth.uid());
grant select on profiles to authenticated;

create or replace function public.is_caretaker() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'caretaker')
$$;

alter table units add column if not exists caretaker_id uuid references auth.users(id) on delete set null;

-- Owners: full access to their own rows (caretakers can never write)
drop policy if exists "own units" on units;
drop policy if exists "own tenants" on tenants;
drop policy if exists "own payments" on payments;
create policy "own units" on units for all using (owner_id = auth.uid() and not public.is_caretaker()) with check (owner_id = auth.uid() and not public.is_caretaker());
create policy "own tenants" on tenants for all using (owner_id = auth.uid() and not public.is_caretaker()) with check (owner_id = auth.uid() and not public.is_caretaker());
create policy "own payments" on payments for all using (owner_id = auth.uid() and not public.is_caretaker()) with check (owner_id = auth.uid() and not public.is_caretaker());

-- Caretakers: read-only, only units assigned to them
drop policy if exists "caretaker units" on units;
drop policy if exists "caretaker tenants" on tenants;
drop policy if exists "caretaker payments" on payments;
create policy "caretaker units" on units for select using (caretaker_id = auth.uid());
create policy "caretaker tenants" on tenants for select using (exists (select 1 from units u where u.id = tenants.unit_id and u.caretaker_id = auth.uid()));
create policy "caretaker payments" on payments for select using (exists (select 1 from units u where u.id = payments.unit_id and u.caretaker_id = auth.uid()));

notify pgrst, 'reload schema';
