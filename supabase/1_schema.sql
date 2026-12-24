-- Step 1 of 4. Tables, admin role and access rules.
-- Safe to run again: existing tables and data are kept.

create schema if not exists private;

-- ---------------------------------------------------------------- admin role
-- A login alone gives no rights. Only people listed here can edit the site,
-- and nobody can add themselves: rows are added from the SQL editor (step 4).
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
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
  seo_title text check (length(seo_title) <= 70),
  seo_description text check (length(seo_description) <= 170),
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
  seo_title text check (length(seo_title) <= 70),
  seo_description text check (length(seo_description) <= 170),
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint capacity_range check (
    (capacity_min_lph is null and capacity_max_lph is null)
    or (capacity_min_lph is not null and capacity_max_lph is not null and capacity_max_lph >= capacity_min_lph)
  )
);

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
create policy "Users can see their own admin row" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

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
