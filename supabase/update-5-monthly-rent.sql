-- Run once in Supabase → SQL Editor.
-- Owner controls Occupied / Vacant; rent is marked paid per unit per month.
alter table units add column if not exists occupied boolean not null default false;
update units u set occupied = exists (select 1 from tenants t where t.unit_id = u.id and t.end_date is null);
alter table payments alter column tenant_id drop not null;
create unique index if not exists payments_unit_month_once on payments(unit_id, month);
notify pgrst, 'reload schema';
