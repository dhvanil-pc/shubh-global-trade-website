-- Takes back 2026-12-31-blog-details.sql. The posts stay, with their title, summary, text, photo and dates.
-- Lost for good: blog categories, key points, questions and related items of posts, author names, own share pictures
-- and original addresses, and the old addresses that send visitors on.
-- First put the website of before back online: the newer one needs these columns.

begin;

drop trigger if exists blog_posts_address on public.blog_posts;
drop trigger if exists blog_posts_featured on public.blog_posts;
drop trigger if exists blog_posts_updated_at on public.blog_posts;
create trigger blog_posts_updated_at before update on public.blog_posts
  for each row execute function private.set_updated_at();
drop function if exists private.keep_old_blog_address();
drop function if exists private.one_featured_post();
drop function if exists private.touch_blog_post();
drop table if exists public.blog_redirects;

alter table public.blog_posts
  drop column if exists category_id,
  drop column if exists author,
  drop column if exists takeaways,
  drop column if exists faqs,
  drop column if exists related_product_ids,
  drop column if exists related_service_ids,
  drop column if exists related_post_ids,
  drop column if exists share_image,
  drop column if exists canonical_url,
  drop column if exists is_featured,
  drop column if exists word_count;
drop table if exists public.blog_categories;

create or replace function private.log_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ignored constant text[] := array['sort_order', 'updated_at'];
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

-- Saves the order of a whole list at once: 10, 20, 30 and so on.
create or replace function public.save_order(list text, ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if list not in ('categories', 'services', 'products', 'projects', 'clients', 'faqs', 'product_models') then
    raise exception 'Unknown list';
  end if;
  execute format(
    'update public.%I as item set sort_order = place.number * 10 from unnest($1) with ordinality as place (id, number) where item.id = place.id',
    list
  ) using ids;
end;
$$;

commit;
