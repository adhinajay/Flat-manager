-- Run once in Supabase → SQL Editor. Adds complaints.
create table if not exists complaints (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references units(id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists complaints_unit_idx on complaints(unit_id);
alter table complaints enable row level security;

drop policy if exists "owners manage complaints" on complaints;
drop policy if exists "tenant sees own unit complaints" on complaints;
drop policy if exists "tenant adds complaint" on complaints;
create policy "owners manage complaints" on complaints for all
  using (not public.is_caretaker()) with check (not public.is_caretaker());
create policy "tenant sees own unit complaints" on complaints for select
  using (exists (select 1 from units u where u.id = complaints.unit_id and u.caretaker_id = auth.uid()));
create policy "tenant adds complaint" on complaints for insert
  with check (created_by = auth.uid() and exists (select 1 from units u where u.id = complaints.unit_id and u.caretaker_id = auth.uid()));

grant select, insert, update, delete on complaints to authenticated;
notify pgrst, 'reload schema';
