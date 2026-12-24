-- Step 2 of 4. Image storage for product and service photos.
-- Files are public to view, limited to 5 MB and to JPEG, PNG, WebP and AVIF. Only admins can add, change or delete.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog', 'catalog', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can list catalog images" on storage.objects;
create policy "Admins can list catalog images" on storage.objects
  for select to authenticated using (bucket_id = 'catalog' and (select private.is_admin()));

drop policy if exists "Admins can upload catalog images" on storage.objects;
create policy "Admins can upload catalog images" on storage.objects
  for insert to authenticated with check (bucket_id = 'catalog' and (select private.is_admin()));

drop policy if exists "Admins can change catalog images" on storage.objects;
create policy "Admins can change catalog images" on storage.objects
  for update to authenticated
  using (bucket_id = 'catalog' and (select private.is_admin()))
  with check (bucket_id = 'catalog' and (select private.is_admin()));

drop policy if exists "Admins can delete catalog images" on storage.objects;
create policy "Admins can delete catalog images" on storage.objects
  for delete to authenticated using (bucket_id = 'catalog' and (select private.is_admin()));
