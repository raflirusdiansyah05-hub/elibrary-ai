-- 0005_borrowings.sql
create table public.borrowings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  book_id uuid not null references public.books(id),
  borrow_date timestamptz not null default now(),
  due_date timestamptz not null,
  return_date timestamptz,
  extension_count int not null default 0,
  status varchar(20) not null default 'dipinjam'
    check (status in ('dipinjam','dikembalikan','kedaluwarsa'))
);
create index idx_borrowings_user on public.borrowings(user_id, status);
create unique index uq_borrowings_active
  on public.borrowings(user_id, book_id) where status = 'dipinjam';
