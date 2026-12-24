-- Product photos: public bucket "products" (read by everyone), written only by staff.
-- Already run by the owner in the Supabase SQL editor. Kept here so the repo matches the database.
-- Limits: 5 MB per file, JPG, PNG or WebP. The app also checks the real file type and saves WebP.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "staff see product photos" on storage.objects for select to authenticated
  using (bucket_id = 'products' and public.is_staff());
create policy "staff add product photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'products' and public.is_staff());
create policy "staff change product photos" on storage.objects for update to authenticated
  using (bucket_id = 'products' and public.is_staff()) with check (bucket_id = 'products' and public.is_staff());
create policy "staff delete product photos" on storage.objects for delete to authenticated
  using (bucket_id = 'products' and public.is_staff());
