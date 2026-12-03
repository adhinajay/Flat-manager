-- Create a login for FlatEase. Change the 3 values, then Run in Supabase → SQL Editor.
create extension if not exists pgcrypto;

do $$
declare
  v_email    text := 'you@example.com';   -- ← login email
  v_password text := 'ChangeMe123';       -- ← password (min 6 characters)
  v_name     text := 'Adhin';             -- ← name shown at top right
  v_id       uuid := gen_random_uuid();
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
    lower(v_email), crypt(v_password, gen_salt('bf')), now(), now(), now(),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', v_name),
    '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text,
          jsonb_build_object('sub', v_id::text, 'email', lower(v_email), 'email_verified', true),
          'email', now(), now(), now());
end $$;

-- Change a password later:
-- update auth.users set encrypted_password = crypt('NewPassword', gen_salt('bf')) where email = 'you@example.com';

-- Set or change the name shown at top right for an existing user:
-- update auth.users set raw_user_meta_data = raw_user_meta_data || '{"full_name":"Adhin"}' where email = 'you@example.com';
