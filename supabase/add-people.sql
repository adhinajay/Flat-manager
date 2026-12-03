-- First create the login in Authentication → Users → Add user (tick Auto Confirm).
-- Then run ONE of these, changing the email and name.

-- Owner (full access, same as every other owner)
insert into profiles (id, role, full_name)
select id, 'owner', 'Owner Name' from auth.users where email = 'owner@gmail.com'
on conflict (id) do update set role = 'owner', full_name = excluded.full_name;

-- Tenant login (role 'caretaker' in the database; sees only units assigned to them)
insert into profiles (id, role, full_name)
select id, 'caretaker', 'Tenant Name' from auth.users where email = 'tenant@gmail.com'
on conflict (id) do update set role = 'caretaker', full_name = excluded.full_name;
