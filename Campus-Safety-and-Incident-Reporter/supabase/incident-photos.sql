insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'incident-photos',
  'incident-photos',
  false,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif']
)
on conflict (id) do update
set
  public = false,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Signed-in users can view incident photos" on storage.objects;
create policy "Signed-in users can view incident photos"
on storage.objects
for select
to authenticated
using (bucket_id = 'incident-photos');

drop policy if exists "Users can upload their incident photos" on storage.objects;
create policy "Users can upload their incident photos"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'incident-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "Users can delete their incident photos" on storage.objects;
create policy "Users can delete their incident photos"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'incident-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
