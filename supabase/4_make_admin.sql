-- Step 4 of 4. Give one login permission to edit the site.
-- First create the login: Supabase > Authentication > Users > Add user (tick "Auto Confirm User").
-- Then replace the email address below with that login's email and press Run.

do $$
declare
  admin_email text := 'owner@example.com'; -- change this
  admin_id uuid;
begin
  select id into admin_id from auth.users where lower(email) = lower(admin_email);
  if admin_id is null then
    raise exception 'No login found for %. Create the user first, then run this again.', admin_email;
  end if;
  insert into public.admin_users (user_id) values (admin_id) on conflict do nothing;
end;
$$;

-- To remove an admin later:
-- delete from public.admin_users where user_id = (select id from auth.users where email = 'person@example.com');
