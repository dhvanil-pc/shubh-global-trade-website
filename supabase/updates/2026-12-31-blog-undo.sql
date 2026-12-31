-- Takes back 2026-12-31-blog.sql. It deletes every blog post, so export the table first (Table Editor, Export).
-- Put a version of the website online that has no blog before you run it.

begin;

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

delete from public.page_seo where path = '/blog';
delete from public.activity_log where area = 'blog_posts';
drop table if exists public.blog_posts;
drop function if exists private.date_blog_post();

commit;
