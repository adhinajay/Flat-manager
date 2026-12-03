-- First create the login in Authentication → Users → Add user (tick Auto Confirm).
-- Then run ONE of these, changing the emails and name.

-- A) Main owner (you) — run once so your name shows
insert into profiles (id, role, full_name, owner_id)
select id, 'owner', 'Adhin', null from auth.users where email = 'adhin1234@gmail.com'
on conflict (id) do update set role = 'owner', full_name = excluded.full_name, owner_id = null;

-- B) Another owner who shares your data
insert into profiles (id, role, full_name, owner_id)
select n.id, 'owner', 'Second Owner', m.id
from auth.users n, auth.users m
where n.email = 'owner2@gmail.com'        -- new owner's login
  and m.email = 'adhin1234@gmail.com'     -- main owner
on conflict (id) do update set role = 'owner', full_name = excluded.full_name, owner_id = excluded.owner_id;

-- C) Caretaker (sees only units you assign in Unit settings)
insert into profiles (id, role, full_name, owner_id)
select n.id, 'caretaker', 'Ravi', m.id
from auth.users n, auth.users m
where n.email = 'caretaker@gmail.com'     -- caretaker's login
  and m.email = 'adhin1234@gmail.com'     -- main owner
on conflict (id) do update set role = 'caretaker', full_name = excluded.full_name, owner_id = excluded.owner_id;
