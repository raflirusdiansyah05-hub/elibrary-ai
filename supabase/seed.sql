-- seed.sql
-- Minimal 5 kategori awal sesuai techstack.md Bagian 2.3
insert into public.categories (category_name) values
  ('Algoritma & Struktur Data'),
  ('Pemrograman & Rekayasa Perangkat Lunak'),
  ('Basis Data & Sistem Informasi'),
  ('Kecerdasan Buatan & Sains Data'),
  ('Jaringan Komputer & Keamanan Siber'),
  ('Matematika & Statistika')
on conflict (category_name) do nothing;

-- Administrator pertama dibuat manual setelah login SSO sekali:
-- update public.users set role_id = 3 where email = 'ganti-dengan-email-admin@contoh.com';
