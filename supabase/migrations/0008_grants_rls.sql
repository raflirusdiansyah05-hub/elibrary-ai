-- 0008_grants_rls.sql
alter table public.roles           enable row level security;
alter table public.allowed_domains enable row level security;
alter table public.users           enable row level security;
alter table public.categories      enable row level security;
alter table public.books           enable row level security;
alter table public.book_files      enable row level security;
alter table public.book_embeddings enable row level security;
alter table public.borrowings      enable row level security;

revoke all on public.roles, public.allowed_domains, public.users, public.categories,
  public.books, public.book_files, public.book_embeddings, public.borrowings
  from anon, authenticated;

grant select on public.roles, public.users, public.borrowings to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update on public.books to authenticated;
grant select, insert, update, delete on public.book_files to authenticated;
grant all on public.roles, public.allowed_domains, public.users, public.categories,
  public.books, public.book_files, public.book_embeddings, public.borrowings
  to service_role;

create policy roles_read on public.roles
  for select to authenticated using (true);

create policy users_read_self_or_admin on public.users
  for select to authenticated
  using (id = auth.uid() or public.current_role_name() = 'administrator');
-- Tidak ada policy update: peran hanya diubah lewat server (secret key).

create policy categories_read on public.categories
  for select to authenticated using (true);
create policy categories_manage on public.categories
  for all to authenticated
  using (public.current_role_name() = 'pustakawan')
  with check (public.current_role_name() = 'pustakawan');

create policy books_read on public.books
  for select to authenticated
  using (deleted_at is null or public.current_role_name() = 'pustakawan');
create policy books_insert on public.books
  for insert to authenticated
  with check (public.current_role_name() = 'pustakawan');
create policy books_update on public.books
  for update to authenticated
  using (public.current_role_name() = 'pustakawan')
  with check (public.current_role_name() = 'pustakawan');

create policy book_files_manage on public.book_files
  for all to authenticated
  using (public.current_role_name() = 'pustakawan')
  with check (public.current_role_name() = 'pustakawan');

create policy borrowings_read on public.borrowings
  for select to authenticated
  using (user_id = auth.uid() or public.current_role_name() = 'pustakawan');
-- Insert/update pinjaman hanya lewat borrow_book() dan update_borrowing().

-- book_embeddings dan allowed_domains: sengaja tanpa policy (tidak bisa diakses client).
