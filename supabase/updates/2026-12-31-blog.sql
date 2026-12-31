-- The blog: its table, its rules, its number on the dashboard and its words in Google.
-- Run it once in the SQL editor of Supabase, in a database that was made before 31 December 2026. Safe to run again.
-- It only adds: nothing that is there is changed or deleted. The same lines stand in 1_schema.sql and 3_seed.sql.
-- To take it back: supabase/updates/2026-12-31-blog-undo.sql.

begin;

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

revoke all on function public.dashboard_summary() from public, anon;
grant execute on function public.dashboard_summary() to authenticated;

insert into public.page_seo (path, title, description) values
  ('/blog', 'Water Treatment Blog: RO, Softeners, Pumps and TDS | Gujarat', 'Short guides in simple English for homes and businesses in Ahmedabad and Gandhinagar: TDS, hard water, RO filters, plant sizes and low water pressure.')
on conflict do nothing;

commit;
