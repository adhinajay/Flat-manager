-- Run once in Supabase → SQL Editor. Lets the server (service_role key) manage logins.
grant usage on schema public to service_role;
grant all on profiles, units, tenants, payments, complaints to service_role;
notify pgrst, 'reload schema';
