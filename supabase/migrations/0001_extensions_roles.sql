-- 0001_extensions_roles.sql
create extension if not exists vector with schema extensions;

create table public.roles (
  id int primary key,
  role_name varchar(50) not null unique
    check (role_name in ('anggota','pustakawan','administrator'))
);
insert into public.roles (id, role_name) values
  (1,'anggota'), (2,'pustakawan'), (3,'administrator');

-- Kosong = semua domain email diterima. Isi untuk membatasi, mis. 'student.gunadarma.ac.id'
create table public.allowed_domains (
  domain text primary key check (domain = lower(domain))
);
