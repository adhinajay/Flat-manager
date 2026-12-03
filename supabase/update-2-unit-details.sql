-- Run once in Supabase → SQL Editor (adds caretaker + address to units)
alter table units add column if not exists caretaker_name text;
alter table units add column if not exists caretaker_phone text;
alter table units add column if not exists address text;
notify pgrst, 'reload schema';
