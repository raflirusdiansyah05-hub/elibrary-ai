-- 0009_storage.sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('books', 'books', false, 20971520,
        array['application/pdf','application/epub+zip'])
on conflict (id) do nothing;

create policy books_bucket_upload on storage.objects
  for insert to authenticated
  with check (bucket_id = 'books' and public.current_role_name() = 'pustakawan');
-- Tidak ada policy baca: file hanya diakses lewat signed URL yang dibuat server.
