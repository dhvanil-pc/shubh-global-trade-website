-- Step 1 of 4. Tables, admin role and access rules.
-- Safe to run again: existing tables and data are kept.

create schema if not exists private;

-- Supabase opens every new table and function to everyone. Here nothing is open until a line below says so.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- ---------------------------------------------------------------- admin role
-- A login alone gives no rights. Only people listed here can edit the site,
-- and nobody can add themselves: rows are added from the SQL editor (step 4).
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- An admin is a person on the list whose login is still open. Signing out, or changing the password, closes a
-- login at once, also for someone who copied it. Every login ends after 3 days.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users as person
    join auth.sessions as login on login.user_id = person.user_id
    where person.user_id = (select auth.uid())
      and login.id = ((select auth.jwt()) ->> 'session_id')::uuid
      and login.created_at > now() - interval '3 days'
  );
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- tables
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  name text not null check (length(trim(name)) between 1 and 80),
  description text not null default '' check (length(description) <= 300),
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  name text not null check (length(trim(name)) between 1 and 120),
  short_description text not null default '' check (length(short_description) <= 200),
  description text not null default '' check (length(description) <= 5000),
  images jsonb not null default '[]' check (jsonb_typeof(images) = 'array'),
  includes text[] not null default '{}',
  suited_for text[] not null default '{}',
  seo_title text check (length(seo_title) <= 200),
  seo_description text check (length(seo_description) <= 400),
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  name text not null check (length(trim(name)) between 1 and 120),
  category_id uuid references public.categories (id) on delete restrict,
  service_id uuid references public.services (id) on delete set null,
  short_description text not null default '' check (length(short_description) <= 200),
  description text not null default '' check (length(description) <= 5000),
  images jsonb not null default '[]' check (jsonb_typeof(images) = 'array'),
  capacity_label text check (length(capacity_label) <= 60),
  capacity_min_lph integer check (capacity_min_lph > 0),
  capacity_max_lph integer check (capacity_max_lph > 0),
  features text[] not null default '{}',
  specifications jsonb not null default '[]' check (jsonb_typeof(specifications) = 'array'),
  applications text[] not null default '{}',
  seo_title text check (length(seo_title) <= 200),
  seo_description text check (length(seo_description) <= 400),
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint capacity_range check (
    (capacity_min_lph is null and capacity_max_lph is null)
    or (capacity_min_lph is not null and capacity_max_lph is not null and capacity_max_lph >= capacity_min_lph)
  )
);

-- Added for the product page: optional size guide rows and questions.
alter table public.products
  add column if not exists capacity_options jsonb not null default '[]'::jsonb check (jsonb_typeof(capacity_options) = 'array'),
  add column if not exists faqs jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array');

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_service_idx on public.products (service_id);

drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at before update on public.categories
  for each row execute function private.set_updated_at();
drop trigger if exists services_updated_at on public.services;
create trigger services_updated_at before update on public.services
  for each row execute function private.set_updated_at();
drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------- permissions
revoke all on public.admin_users, public.categories, public.services, public.products from anon, authenticated;
grant select on public.categories, public.services, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.services, public.products to authenticated;
grant select on public.admin_users to authenticated;

-- ---------------------------------------------------------------- row level security
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.products enable row level security;

drop policy if exists "Users can see their own admin row" on public.admin_users;
drop policy if exists "Admins can see their own row" on public.admin_users;
create policy "Admins can see their own row" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()) and (select private.is_admin()));

drop policy if exists "Anyone can read categories" on public.categories;
create policy "Anyone can read categories" on public.categories
  for select to anon, authenticated using (true);
drop policy if exists "Anyone can read published services" on public.services;
create policy "Anyone can read published services" on public.services
  for select to anon, authenticated using (is_published or (select private.is_admin()));
drop policy if exists "Anyone can read published products" on public.products;
create policy "Anyone can read published products" on public.products
  for select to anon, authenticated using (is_published or (select private.is_admin()));

do $$
declare
  t text;
begin
  foreach t in array array['categories', 'services', 'products'] loop
    execute format('drop policy if exists "Admins can add" on public.%I', t);
    execute format('create policy "Admins can add" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
    execute format('drop policy if exists "Admins can change" on public.%I', t);
    execute format('create policy "Admins can change" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('drop policy if exists "Admins can delete" on public.%I', t);
    execute format('create policy "Admins can delete" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
  end loop;
end;
$$;

-- ================================================================ website content and enquiries
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  headline text not null check (length(trim(headline)) between 1 and 40),
  title text not null check (length(trim(title)) between 1 and 120),
  group_name text not null check (length(trim(group_name)) between 1 and 60),
  product_id uuid references public.products (id) on delete set null,
  image jsonb not null check (jsonb_typeof(image) = 'object'),
  focus text not null default '50% 50%' check (focus ~ '^[0-9]{1,3}% [0-9]{1,3}%$'),
  show_on_home boolean not null default false,
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_product_idx on public.projects (product_id);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 80),
  detail text check (length(detail) <= 80),
  logo jsonb not null check (jsonb_typeof(logo) = 'object'),
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null check (length(trim(question)) between 1 and 160),
  answer text not null check (length(trim(answer)) between 1 and 1000),
  link_label text check (length(link_label) <= 80),
  link_href text check (link_href ~ '^/[a-z0-9/-]*$' and length(link_href) <= 200),
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint link_complete check ((link_label is null) = (link_href is null))
);

-- One row only.
create table if not exists public.site_settings (
  id boolean primary key default true check (id),
  company_name text not null check (length(trim(company_name)) between 1 and 80),
  email text not null check (length(email) <= 200),
  phone text not null check (length(phone) <= 20),
  phone_secondary text check (length(phone_secondary) <= 20),
  whatsapp_number text not null check (length(whatsapp_number) <= 20),
  whatsapp_message text not null default '' check (length(whatsapp_message) <= 300),
  address_street text not null check (length(address_street) <= 300),
  address_city text not null check (length(address_city) <= 80),
  address_region text not null check (length(address_region) <= 80),
  address_postal_code text not null check (length(address_postal_code) <= 12),
  -- {"Monday": {"opens": "09:30", "closes": "18:00"}, "Sunday": null}. Null or missing means closed.
  hours jsonb not null default '{}' check (jsonb_typeof(hours) = 'object'),
  areas_served text[] not null default '{}',
  facebook_url text check (length(facebook_url) <= 300),
  instagram_url text check (length(instagram_url) <= 300),
  map_embed_url text check (map_embed_url like 'https://www.google.com/maps/embed?%' and length(map_embed_url) <= 1000),
  updated_at timestamptz not null default now()
);
-- Pages of the admin panel that are left out of its menu, for example {/admin/faqs}.
alter table public.site_settings
  add column if not exists hidden_menus text[] not null default '{}' check (cardinality(hidden_menus) <= 20);
-- Who gets an email for each new enquiry. Empty: the address in "email".
alter table public.site_settings
  add column if not exists inquiry_emails text[] not null default '{}';
alter table public.site_settings drop constraint if exists site_settings_inquiry_emails_check;
alter table public.site_settings
  add constraint site_settings_inquiry_emails_check check (cardinality(inquiry_emails) <= 3);

-- The company logo, and the same one with white letters for navy grounds. Empty: the logo that ships with the website.
alter table public.site_settings
  add column if not exists logo jsonb check (jsonb_typeof(logo) = 'object'),
  add column if not exists logo_on_dark jsonb check (jsonb_typeof(logo_on_dark) = 'object');

-- Title and text in Google for the fixed pages. Products and services keep their own.
create table if not exists public.page_seo (
  path text primary key check (path ~ '^/[a-z0-9/-]*$' and length(path) <= 80),
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null check (length(trim(description)) between 1 and 400),
  updated_at timestamptz not null default now()
);

-- The panel says which length suits Google, so the database only stops what cannot be meant.
-- Older databases allowed 70 and 170 letters.
alter table public.products
  drop constraint if exists products_seo_title_check,
  drop constraint if exists products_seo_description_check,
  add constraint products_seo_title_check check (length(seo_title) <= 200),
  add constraint products_seo_description_check check (length(seo_description) <= 400);
alter table public.services
  drop constraint if exists services_seo_title_check,
  drop constraint if exists services_seo_description_check,
  add constraint services_seo_title_check check (length(seo_title) <= 200),
  add constraint services_seo_description_check check (length(seo_description) <= 400);
alter table public.page_seo
  drop constraint if exists page_seo_title_check,
  drop constraint if exists page_seo_description_check,
  add constraint page_seo_title_check check (length(trim(title)) between 1 and 200),
  add constraint page_seo_description_check check (length(trim(description)) between 1 and 400);

-- The picture beside a shared link, and the codes that prove to Google and Bing that the website is yours.
alter table public.page_seo
  add column if not exists share_image jsonb check (jsonb_typeof(share_image) = 'object');
alter table public.site_settings
  add column if not exists share_image jsonb check (jsonb_typeof(share_image) = 'object'),
  add column if not exists google_code text check (google_code ~ '^[A-Za-z0-9_-]{20,100}$'),
  add column if not exists bing_code text check (bing_code ~ '^[A-Fa-f0-9]{32}$');

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('quote', 'contact')),
  name text not null check (length(name) between 1 and 100),
  phone text not null check (length(phone) between 1 and 25),
  email text not null default '' check (length(email) <= 200),
  company text not null default '' check (length(company) <= 120),
  item text not null default '' check (length(item) <= 120),
  capacity text not null default '' check (length(capacity) <= 80),
  location text not null default '' check (length(location) <= 160),
  message text not null default '' check (length(message) <= 2000),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  note text not null default '' check (length(note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- One column to search in, with the phone number also without spaces.
  search_text text generated always as (
    lower(name || ' ' || phone || ' ' || regexp_replace(phone, '[^0-9]', '', 'g') || ' ' || email || ' ' || company || ' ' || item || ' ' || location)
  ) stored
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status, created_at desc);

-- What was changed in the admin panel, for the dashboard. Written by the database itself.
create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  area text not null,
  action text not null check (action in ('added', 'changed', 'shown', 'hidden', 'deleted')),
  item_id text,
  item_name text not null,
  created_at timestamptz not null default now()
);

do $$
declare
  t text;
begin
  foreach t in array array['projects', 'clients', 'faqs', 'site_settings', 'page_seo', 'enquiries'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_updated_at', t);
    execute format('create trigger %I before update on public.%I for each row execute function private.set_updated_at()', t || '_updated_at', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------- activity record
create or replace function private.log_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ignored constant text[] := array['sort_order', 'updated_at', 'is_featured'];
  was jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  is_now jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  item jsonb := coalesce(is_now, was);
  what text;
  new_id bigint;
begin
  -- Only changes by a signed-in person, not setup scripts.
  if auth.uid() is null then return null; end if;
  what := case
    when tg_op = 'INSERT' then 'added'
    when tg_op = 'DELETE' then 'deleted'
    when was - ignored = is_now - ignored then null
    when was -> 'is_published' is distinct from is_now -> 'is_published'
      then case when (is_now ->> 'is_published')::boolean then 'shown' else 'hidden' end
    else 'changed'
  end;
  if what is null then return null; end if;

  insert into public.activity_log (area, action, item_id, item_name)
  values (
    tg_table_name,
    what,
    coalesce(item ->> 'path', item ->> 'id'),
    coalesce(item ->> 'path', item ->> 'name', item ->> 'question', item ->> 'title', item ->> 'company_name', '')
  )
  returning id into new_id;
  -- The last 200 are enough.
  delete from public.activity_log where id <= new_id - 200;
  return null;
end;
$$;
revoke all on function private.log_activity() from public;

do $$
declare
  t text;
begin
  foreach t in array array['categories', 'services', 'products', 'projects', 'clients', 'faqs', 'site_settings', 'page_seo'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_log', t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function private.log_activity()', t || '_log', t);
  end loop;
end;
$$;

-- ================================================================ available models of a product
create table if not exists public.product_models (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 120),
  short_description text not null default '' check (length(short_description) <= 200),
  capacity text check (length(capacity) <= 60),
  price text check (length(price) <= 40),
  images jsonb not null default '[]' check (jsonb_typeof(images) = 'array'),
  specifications jsonb not null default '[]' check (jsonb_typeof(specifications) = 'array'),
  features text[] not null default '{}',
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists product_models_product_idx on public.product_models (product_id);

drop trigger if exists product_models_updated_at on public.product_models;
create trigger product_models_updated_at before update on public.product_models
  for each row execute function private.set_updated_at();
drop trigger if exists product_models_log on public.product_models;
create trigger product_models_log after insert or update or delete on public.product_models
  for each row execute function private.log_activity();

revoke all on public.product_models from anon, authenticated;
grant select on public.product_models to anon, authenticated;
grant insert, update, delete on public.product_models to authenticated;

alter table public.product_models enable row level security;
drop policy if exists "Anyone can read what is published" on public.product_models;
create policy "Anyone can read what is published" on public.product_models
  for select to anon, authenticated using (is_published or (select private.is_admin()));
drop policy if exists "Admins can add" on public.product_models;
create policy "Admins can add" on public.product_models
  for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "Admins can change" on public.product_models;
create policy "Admins can change" on public.product_models
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admins can delete" on public.product_models;
create policy "Admins can delete" on public.product_models
  for delete to authenticated using ((select private.is_admin()));

-- ---------------------------------------------------------------- enquiries: a limit the website cannot switch off
create or replace function private.limit_enquiries()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.enquiries where created_at > now() - interval '1 hour') >= 100 then
    raise sqlstate 'PT429' using message = 'Too many enquiries in one hour';
  end if;
  return new;
end;
$$;
revoke all on function private.limit_enquiries() from public;
drop trigger if exists enquiries_limit on public.enquiries;
create trigger enquiries_limit before insert on public.enquiries
  for each row execute function private.limit_enquiries();

-- ---------------------------------------------------------------- permissions
revoke all on public.projects, public.clients, public.faqs, public.site_settings, public.page_seo,
  public.enquiries, public.activity_log from anon, authenticated;
grant select on public.projects, public.clients, public.faqs, public.site_settings, public.page_seo to anon, authenticated;
grant insert, update, delete on public.projects, public.clients, public.faqs to authenticated;
grant insert, update on public.site_settings, public.page_seo to authenticated;
-- Visitors can only add an enquiry, and only fill in the answers of the form. They can never read one.
grant insert (kind, name, phone, email, company, item, capacity, location, message) on public.enquiries to anon;
grant select, delete on public.enquiries to authenticated;
grant update (status, note) on public.enquiries to authenticated;
grant select on public.activity_log to authenticated;

-- ---------------------------------------------------------------- row level security
alter table public.projects enable row level security;
alter table public.clients enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;
alter table public.page_seo enable row level security;
alter table public.enquiries enable row level security;
alter table public.activity_log enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array['projects', 'clients', 'faqs'] loop
    execute format('drop policy if exists "Anyone can read what is published" on public.%I', t);
    execute format('create policy "Anyone can read what is published" on public.%I for select to anon, authenticated using (is_published or (select private.is_admin()))', t);
  end loop;
  foreach t in array array['site_settings', 'page_seo'] loop
    execute format('drop policy if exists "Anyone can read" on public.%I', t);
    execute format('create policy "Anyone can read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
  foreach t in array array['enquiries', 'activity_log'] loop
    execute format('drop policy if exists "Admins can read" on public.%I', t);
    execute format('create policy "Admins can read" on public.%I for select to authenticated using ((select private.is_admin()))', t);
  end loop;
  foreach t in array array['projects', 'clients', 'faqs', 'site_settings', 'page_seo'] loop
    execute format('drop policy if exists "Admins can add" on public.%I', t);
    execute format('create policy "Admins can add" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
  end loop;
  foreach t in array array['projects', 'clients', 'faqs', 'site_settings', 'page_seo', 'enquiries'] loop
    execute format('drop policy if exists "Admins can change" on public.%I', t);
    execute format('create policy "Admins can change" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
  foreach t in array array['projects', 'clients', 'faqs', 'enquiries'] loop
    execute format('drop policy if exists "Admins can delete" on public.%I', t);
    execute format('create policy "Admins can delete" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
  end loop;
end;
$$;

drop policy if exists "Visitors can send an enquiry" on public.enquiries;
create policy "Visitors can send an enquiry" on public.enquiries
  for insert to anon with check (status = 'new' and note = '');

-- ================================================================ notes, follow-ups and history of an enquiry
-- Only adds: enquiries that are already here stay as they are.
alter table public.enquiries
  add column if not exists follow_up_at timestamptz,
  add column if not exists follow_up_note text not null default '' check (length(follow_up_note) <= 500);
alter table public.enquiries drop constraint if exists enquiries_status_check;
alter table public.enquiries
  add constraint enquiries_status_check check (status in ('new', 'contacted', 'follow_up', 'closed'));
grant update (follow_up_at, follow_up_note) on public.enquiries to authenticated;

create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries (id) on delete cascade,
  text text not null check (length(trim(text)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id, created_at desc);

-- What was done with an enquiry. Written by the database itself, so nobody can add or change a line.
create table if not exists public.enquiry_events (
  id bigint generated always as identity primary key,
  enquiry_id uuid not null references public.enquiries (id) on delete cascade,
  kind text not null check (kind in (
    'status', 'note_added', 'note_edited', 'note_deleted', 'follow_up_set', 'follow_up_moved', 'follow_up_removed'
  )),
  -- The new status, or the time of the follow-up. Never the words of a note.
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists enquiry_events_enquiry_idx on public.enquiry_events (enquiry_id, id desc);

-- The single note an enquiry could have before becomes the first one in the list.
insert into public.enquiry_notes (enquiry_id, text, created_at, updated_at)
  select id, note, updated_at, updated_at from public.enquiries where trim(note) <> '';
update public.enquiries set note = '' where note <> '';

create or replace function private.log_enquiry_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Only changes by a signed-in person, not setup scripts.
  if auth.uid() is null then return null; end if;
  if new.follow_up_at is distinct from old.follow_up_at then
    insert into public.enquiry_events (enquiry_id, kind, detail) values (
      new.id,
      case
        when new.follow_up_at is null then 'follow_up_removed'
        when old.follow_up_at is null then 'follow_up_set'
        else 'follow_up_moved'
      end,
      coalesce(to_char(new.follow_up_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), '')
    );
    -- Setting a follow-up also sets the status. One line is enough for that.
    if new.follow_up_at is not null and new.status = 'follow_up' then return null; end if;
  end if;
  if new.status <> old.status then
    insert into public.enquiry_events (enquiry_id, kind, detail) values (new.id, 'status', new.status);
  end if;
  return null;
end;
$$;

create or replace function private.log_enquiry_note()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then return null; end if;
  if tg_op = 'UPDATE' and new.text = old.text then return null; end if;
  -- When a whole enquiry is deleted its notes go too, and then there is nothing left to write this under.
  insert into public.enquiry_events (enquiry_id, kind)
    select id, case tg_op when 'INSERT' then 'note_added' when 'UPDATE' then 'note_edited' else 'note_deleted' end
    from public.enquiries where id = case when tg_op = 'DELETE' then old.enquiry_id else new.enquiry_id end;
  return null;
end;
$$;
revoke all on function private.log_enquiry_change() from public;
revoke all on function private.log_enquiry_note() from public;

drop trigger if exists enquiries_log on public.enquiries;
create trigger enquiries_log after update of status, follow_up_at on public.enquiries
  for each row execute function private.log_enquiry_change();
drop trigger if exists enquiry_notes_log on public.enquiry_notes;
create trigger enquiry_notes_log after insert or update or delete on public.enquiry_notes
  for each row execute function private.log_enquiry_note();
drop trigger if exists enquiry_notes_updated_at on public.enquiry_notes;
create trigger enquiry_notes_updated_at before update on public.enquiry_notes
  for each row execute function private.set_updated_at();

revoke all on public.enquiry_notes, public.enquiry_events from anon, authenticated;
grant select, delete on public.enquiry_notes to authenticated;
grant insert (enquiry_id, text) on public.enquiry_notes to authenticated;
grant update (text) on public.enquiry_notes to authenticated;
grant select on public.enquiry_events to authenticated;

alter table public.enquiry_notes enable row level security;
alter table public.enquiry_events enable row level security;
drop policy if exists "Admins can read" on public.enquiry_notes;
create policy "Admins can read" on public.enquiry_notes
  for select to authenticated using ((select private.is_admin()));
drop policy if exists "Admins can add" on public.enquiry_notes;
create policy "Admins can add" on public.enquiry_notes
  for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "Admins can change" on public.enquiry_notes;
create policy "Admins can change" on public.enquiry_notes
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admins can delete" on public.enquiry_notes;
create policy "Admins can delete" on public.enquiry_notes
  for delete to authenticated using ((select private.is_admin()));
drop policy if exists "Admins can read" on public.enquiry_events;
create policy "Admins can read" on public.enquiry_events
  for select to authenticated using ((select private.is_admin()));

-- One enquiry with its notes, its history and the ones before and after it, in one trip to the database.
-- Runs with the rights of the person who calls it, so the rules above still apply.
create or replace function public.enquiry_details(enquiry uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'enquiry', to_jsonb(one) - array['search_text', 'note', 'updated_at'],
    'notes', coalesce((
      select jsonb_agg(
        jsonb_build_object('id', id, 'text', text, 'created_at', created_at, 'updated_at', updated_at)
        order by created_at desc, id
      )
      from public.enquiry_notes where enquiry_id = one.id
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(to_jsonb(latest) order by latest.id)
      from (
        select id, kind, detail, created_at
        from public.enquiry_events where enquiry_id = one.id order by id desc limit 100
      ) latest
    ), '[]'::jsonb),
    -- As in the list, the newest enquiry comes first.
    'previous', (
      select jsonb_build_object('id', id, 'name', name) from public.enquiries
      where (created_at, id) > (one.created_at, one.id) order by created_at, id limit 1
    ),
    'next', (
      select jsonb_build_object('id', id, 'name', name) from public.enquiries
      where (created_at, id) < (one.created_at, one.id) order by created_at desc, id desc limit 1
    )
  )
  from public.enquiries as one where one.id = enquiry;
$$;
revoke all on function public.enquiry_details(uuid) from public, anon;
grant execute on function public.enquiry_details(uuid) to authenticated;

-- ================================================================ blog
-- A post is a draft (is_published is false), waits for its date, or is live. A post that waits needs nobody: from
-- "publish_at" on, the rule below lets visitors read it.
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  name text not null check (length(trim(name)) between 1 and 120),
  short_description text not null default '' check (length(short_description) <= 300),
  body text not null default '' check (length(body) <= 20000),
  image jsonb check (jsonb_typeof(image) = 'object'),
  seo_title text check (length(seo_title) <= 200),
  seo_description text check (length(seo_description) <= 400),
  is_published boolean not null default false,
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Nothing unfinished can go live, also not with the switch in the list.
  constraint complete_before_live check (
    not is_published
    or (publish_at is not null and image is not null and trim(short_description) <> '' and trim(body) <> '')
  )
);
create index if not exists blog_posts_live_idx on public.blog_posts (publish_at desc) where is_published;

-- "Live now" comes without a date, so the clock of the database decides. A post that is live already keeps its date.
create or replace function private.date_blog_post()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_published and new.publish_at is null then
    new.publish_at := case
      when tg_op = 'UPDATE' and old.publish_at <= now() then old.publish_at
      else now()
    end;
  end if;
  return new;
end;
$$;
revoke all on function private.date_blog_post() from public;

drop trigger if exists blog_posts_date on public.blog_posts;
create trigger blog_posts_date before insert or update on public.blog_posts
  for each row execute function private.date_blog_post();
drop trigger if exists blog_posts_updated_at on public.blog_posts;
create trigger blog_posts_updated_at before update on public.blog_posts
  for each row execute function private.set_updated_at();
drop trigger if exists blog_posts_log on public.blog_posts;
create trigger blog_posts_log after insert or update or delete on public.blog_posts
  for each row execute function private.log_activity();

revoke all on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

alter table public.blog_posts enable row level security;
drop policy if exists "Anyone can read what is live" on public.blog_posts;
create policy "Anyone can read what is live" on public.blog_posts
  for select to anon, authenticated
  using ((is_published and publish_at <= now()) or (select private.is_admin()));
drop policy if exists "Admins can add" on public.blog_posts;
create policy "Admins can add" on public.blog_posts
  for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "Admins can change" on public.blog_posts;
create policy "Admins can change" on public.blog_posts
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admins can delete" on public.blog_posts;
create policy "Admins can delete" on public.blog_posts
  for delete to authenticated using ((select private.is_admin()));

-- ================================================================ blog: categories and what stands around a post
-- Groups of posts, for the buttons above the list. They are apart from the categories of the products.
create table if not exists public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  name text not null unique check (length(trim(name)) between 1 and 60),
  description text not null default '' check (length(description) <= 300),
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists blog_categories_updated_at on public.blog_categories;
create trigger blog_categories_updated_at before update on public.blog_categories
  for each row execute function private.set_updated_at();
drop trigger if exists blog_categories_log on public.blog_categories;
create trigger blog_categories_log after insert or update or delete on public.blog_categories
  for each row execute function private.log_activity();

revoke all on public.blog_categories from anon, authenticated;
grant select on public.blog_categories to anon, authenticated;
grant insert, update, delete on public.blog_categories to authenticated;

alter table public.blog_categories enable row level security;
drop policy if exists "Anyone can read blog categories" on public.blog_categories;
create policy "Anyone can read blog categories" on public.blog_categories
  for select to anon, authenticated using (true);
drop policy if exists "Admins can add" on public.blog_categories;
create policy "Admins can add" on public.blog_categories
  for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "Admins can change" on public.blog_categories;
create policy "Admins can change" on public.blog_categories
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admins can delete" on public.blog_categories;
create policy "Admins can delete" on public.blog_categories
  for delete to authenticated using ((select private.is_admin()));

-- Everything here is empty at first, so a post from before looks and works as it did.
alter table public.blog_posts
  add column if not exists category_id uuid references public.blog_categories (id) on delete set null,
  add column if not exists author text check (length(trim(author)) between 1 and 80),
  add column if not exists takeaways text[] not null default '{}' check (cardinality(takeaways) <= 5),
  add column if not exists faqs jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  add column if not exists related_product_ids uuid[] not null default '{}' check (cardinality(related_product_ids) <= 6),
  add column if not exists related_service_ids uuid[] not null default '{}' check (cardinality(related_service_ids) <= 6),
  add column if not exists related_post_ids uuid[] not null default '{}' check (cardinality(related_post_ids) <= 3),
  add column if not exists share_image jsonb check (jsonb_typeof(share_image) = 'object'),
  add column if not exists canonical_url text check (canonical_url like 'https://%' and length(canonical_url) <= 300),
  add column if not exists is_featured boolean not null default false,
  -- For the reading time, so the list need not read the text of every post. The same marks are left out in
  -- src/lib/blog/text.ts.
  add column if not exists word_count integer generated always as (
    coalesce(array_length(regexp_split_to_array(
      nullif(trim(regexp_replace(
        body,
        '(^|\n)[ \t]*(#{2,3}|[-*•>]|!!)[ \t]+|\||-{3,}|!\[[^]]*\]\([^)]*\)',
        ' ', 'g'
      )), ''),
      '\s+'
    ), 1), 0)
  ) stored;
create index if not exists blog_posts_category_idx on public.blog_posts (category_id);

-- "updated_at" tells Google when the words changed. Where a post stands on the website does not count.
create or replace function private.touch_blog_post()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  place constant text[] := array[
    'is_featured', 'category_id', 'related_product_ids', 'related_service_ids', 'related_post_ids',
    'word_count', 'updated_at'
  ];
begin
  if to_jsonb(new) - place is distinct from to_jsonb(old) - place then new.updated_at := now(); end if;
  return new;
end;
$$;
revoke all on function private.touch_blog_post() from public;
drop trigger if exists blog_posts_updated_at on public.blog_posts;
create trigger blog_posts_updated_at before update on public.blog_posts
  for each row execute function private.touch_blog_post();

-- One post stands large at the top of the list. Choosing another one takes the place of the last.
create or replace function private.one_featured_post()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.blog_posts set is_featured = false where is_featured and id <> new.id;
  return null;
end;
$$;
revoke all on function private.one_featured_post() from public;
drop trigger if exists blog_posts_featured on public.blog_posts;
create trigger blog_posts_featured after insert or update of is_featured on public.blog_posts
  for each row when (new.is_featured) execute function private.one_featured_post();

-- The old address of a post that visitors could read. The website sends people and Google on to the new one.
create table if not exists public.blog_redirects (
  old_slug text primary key,
  post_id uuid not null references public.blog_posts (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists blog_redirects_post_idx on public.blog_redirects (post_id);

-- Written by the database itself, so nobody can send visitors elsewhere.
create or replace function private.keep_old_blog_address()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.is_published and old.publish_at <= now() then
    insert into public.blog_redirects (old_slug, post_id) values (old.slug, old.id)
    on conflict (old_slug) do update set post_id = excluded.post_id, created_at = now();
  end if;
  delete from public.blog_redirects where old_slug = new.slug;
  return null;
end;
$$;
revoke all on function private.keep_old_blog_address() from public;
drop trigger if exists blog_posts_address on public.blog_posts;
create trigger blog_posts_address after update of slug on public.blog_posts
  for each row when (old.slug is distinct from new.slug) execute function private.keep_old_blog_address();

revoke all on public.blog_redirects from anon, authenticated;
grant select on public.blog_redirects to anon, authenticated;
alter table public.blog_redirects enable row level security;
-- The rule of "blog_posts" decides here too: a visitor finds nothing for a post that is not live.
drop policy if exists "Anyone can read where a live post went" on public.blog_redirects;
create policy "Anyone can read where a live post went" on public.blog_redirects
  for select to anon, authenticated
  using (exists (select 1 from public.blog_posts as post where post.id = post_id));

-- ---------------------------------------------------------------- functions the admin panel calls
-- Both run with the rights of the person who calls them, so the rules above still apply.

-- Everything on the dashboard in one trip to the database.
create or replace function public.dashboard_summary()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with month as (
    select date_trunc('month', now() at time zone 'Asia/Kolkata') as starts_at
  ),
  today as (
    select (now() at time zone 'Asia/Kolkata')::date as date
  )
  select jsonb_build_object(
    'products', (select jsonb_build_object('total', count(*), 'visible', count(*) filter (where is_published)) from public.products),
    'services', (select jsonb_build_object('total', count(*), 'visible', count(*) filter (where is_published)) from public.services),
    'projects', (select jsonb_build_object('total', count(*), 'visible', count(*) filter (where is_published)) from public.projects),
    'clients', (select jsonb_build_object('total', count(*), 'visible', count(*) filter (where is_published)) from public.clients),
    'models', (select jsonb_build_object('total', count(*), 'visible', count(*) filter (where is_published)) from public.product_models),
    'faqs', (select jsonb_build_object('total', count(*), 'visible', count(*) filter (where is_published)) from public.faqs),
    'posts', (select jsonb_build_object('total', count(*), 'visible', count(*) filter (where is_published and publish_at <= now())) from public.blog_posts),
    'enquiries', (
      select jsonb_build_object(
        'new', count(*) filter (where status = 'new'),
        'contacted', count(*) filter (where status = 'contacted'),
        'total', count(*),
        'this_month', count(*) filter (where created_at at time zone 'Asia/Kolkata' >= (select starts_at from month)),
        'last_month', count(*) filter (
          where created_at at time zone 'Asia/Kolkata' < (select starts_at from month)
            and created_at at time zone 'Asia/Kolkata' >= (select starts_at from month) - interval '1 month'
        )
      )
      from public.enquiries
    ),
    'pending', coalesce((
      select jsonb_agg(to_jsonb(latest) order by latest.created_at desc)
      from (
        select id, kind, name, phone, item, location, created_at
        from public.enquiries where status = 'new' order by created_at desc limit 5
      ) latest
    ), '[]'::jsonb),
    'most_asked', coalesce((
      select jsonb_agg(to_jsonb(top) order by top.count desc, top.item)
      from (
        select item, count(*) as count
        from public.enquiries where item <> '' and created_at > now() - interval '90 days'
        group by item order by count(*) desc, item limit 5
      ) top
    ), '[]'::jsonb),
    -- One entry for each of the last 30 days in India, also for a day without an enquiry.
    'trend', (
      select jsonb_agg(jsonb_build_object('day', days.day, 'count', coalesce(found.count, 0)) order by days.day)
      from (select today.date - ago as day from today, generate_series(0, 29) as ago) days
      left join (
        select (created_at at time zone 'Asia/Kolkata')::date as day, count(*) as count
        from public.enquiries where created_at > now() - interval '31 days'
        group by 1
      ) found on found.day = days.day
    ),
    'activity', coalesce((
      select jsonb_agg(to_jsonb(recent) order by recent.id desc)
      from (select id, area, action, item_id, item_name, created_at from public.activity_log order by id desc limit 8) recent
    ), '[]'::jsonb)
  );
$$;

-- Saves the order of a whole list at once: 10, 20, 30 and so on.
create or replace function public.save_order(list text, ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if list not in ('categories', 'services', 'products', 'projects', 'clients', 'faqs', 'product_models', 'blog_categories') then
    raise exception 'Unknown list';
  end if;
  execute format(
    'update public.%I as item set sort_order = place.number * 10 from unnest($1) with ordinality as place (id, number) where item.id = place.id',
    list
  ) using ids;
end;
$$;

revoke all on function public.dashboard_summary() from public, anon;
revoke all on function public.save_order(text, uuid[]) from public, anon;
grant execute on function public.dashboard_summary() to authenticated;
grant execute on function public.save_order(text, uuid[]) to authenticated;
