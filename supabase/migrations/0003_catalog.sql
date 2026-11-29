-- 0003_catalog.sql
create table public.categories (
  id int generated always as identity primary key,
  category_name varchar(100) not null unique
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  isbn varchar(20),
  title varchar(255) not null,
  author varchar(255) not null,
  category_id int not null references public.categories(id),
  synopsis text not null,
  indexing_status text not null default 'belum'
    check (indexing_status in ('belum','diproses','siap','terbatas','gagal')),
  indexing_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_books_category on public.books(category_id);

create table public.book_files (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  file_path varchar(500) not null unique,
  file_format text not null check (file_format in ('pdf','epub')),
  file_size_mb float not null check (file_size_mb > 0 and file_size_mb <= 20)
);
create index idx_book_files_book on public.book_files(book_id);
