-- FlatEase schema. Run this once in Supabase → SQL Editor.
-- Every row belongs to the logged-in owner; Row Level Security keeps data private.

create table if not exists units (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,                       -- e.g. "Room 101", "Shop 2"
  kind text not null check (kind in ('room', 'shop')),
  monthly_rent numeric(12,2) not null default 0,
  caretaker_name text,
  caretaker_phone text,
  address text,
  created_at timestamptz not null default now()
);

create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  unit_id uuid not null references units(id) on delete cascade,
  name text not null,
  phone text,
  deposit numeric(12,2) not null default 0,
  due_day int not null default 5 check (due_day between 1 and 28),
  start_date date not null default current_date,
  end_date date,                            -- null = currently living / renting
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tenant_id uuid not null references tenants(id) on delete cascade,
  unit_id uuid not null references units(id) on delete cascade,
  month date not null,                      -- first day of the rent month, e.g. 2026-12-01
  amount numeric(12,2) not null,
  method text not null default 'UPI',       -- UPI / Cash / Bank
  paid_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists tenants_unit_idx on tenants(unit_id) where end_date is null;
create index if not exists payments_month_idx on payments(month);

alter table units enable row level security;
alter table tenants enable row level security;
alter table payments enable row level security;

drop policy if exists "own units" on units;
drop policy if exists "own tenants" on tenants;
drop policy if exists "own payments" on payments;
create policy "own units" on units for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own tenants" on tenants for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own payments" on payments for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on units, tenants, payments to authenticated;
