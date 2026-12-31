-- The blog: categories, key points, questions, related items, the post at the top and old addresses.
-- Run it once in the SQL editor of Supabase, after 2026-12-31-blog.sql and before the new website goes live. Safe to
-- run again. It only adds: no post and no text is changed or deleted, and the website of before keeps working.
-- The same lines stand in 1_schema.sql and 3_seed.sql. To take it back: 2026-12-31-blog-details-undo.sql.

begin;

-- Moving another post to the top is not a change to the post that was there.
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

insert into public.blog_categories (id, slug, name, sort_order) values
  ('00000000-0000-4000-8000-000000000101', 'ro-plants', 'RO Plants', 10),
  ('00000000-0000-4000-8000-000000000102', 'water-softeners', 'Water Softeners', 20),
  ('00000000-0000-4000-8000-000000000103', 'water-purifiers', 'Water Purifiers', 30),
  ('00000000-0000-4000-8000-000000000104', 'pressure-pumps', 'Pressure Pumps', 40),
  ('00000000-0000-4000-8000-000000000105', 'maintenance-amc', 'Maintenance & AMC', 50),
  ('00000000-0000-4000-8000-000000000106', 'buying-guides', 'Buying Guides', 60)
on conflict do nothing;

commit;
