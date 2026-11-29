-- 0006_borrowing_functions.sql
-- Aturan pinjam: maks 3 aktif, 7 hari, perpanjang 1 kali. Ubah di sini DAN lib/borrowing/rules.ts.
create or replace function public.borrow_book(p_book_id uuid)
returns public.borrowings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_row public.borrowings;
begin
  if v_user is null or public.current_role_name() is distinct from 'anggota' then
    raise exception 'FORBIDDEN';
  end if;

  -- cegah dua request bersamaan melewati batas pinjam
  perform pg_advisory_xact_lock(hashtext(v_user::text));

  update public.borrowings set status = 'kedaluwarsa'
  where user_id = v_user and status = 'dipinjam' and due_date <= now();

  if not exists (select 1 from public.books where id = p_book_id and deleted_at is null) then
    raise exception 'BOOK_NOT_FOUND';
  end if;
  if exists (select 1 from public.borrowings
             where user_id = v_user and book_id = p_book_id and status = 'dipinjam') then
    raise exception 'ALREADY_BORROWED';
  end if;
  if (select count(*) from public.borrowings
      where user_id = v_user and status = 'dipinjam') >= 3 then
    raise exception 'LIMIT_REACHED';
  end if;

  insert into public.borrowings (user_id, book_id, due_date)
  values (v_user, p_book_id, now() + interval '7 days')
  returning * into v_row;
  return v_row;
end;
$$;

create or replace function public.update_borrowing(p_id uuid, p_action text)
returns public.borrowings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.borrowings;
begin
  select * into v_row from public.borrowings
  where id = p_id and user_id = auth.uid() for update;

  if v_row.id is null then raise exception 'NOT_FOUND'; end if;
  if v_row.status <> 'dipinjam' or v_row.due_date <= now() then
    raise exception 'NOT_ACTIVE';
  end if;

  if p_action = 'extend' then
    if v_row.extension_count >= 1 then raise exception 'EXTENSION_LIMIT'; end if;
    update public.borrowings
    set due_date = due_date + interval '7 days', extension_count = extension_count + 1
    where id = p_id returning * into v_row;
  elsif p_action = 'return' then
    update public.borrowings
    set status = 'dikembalikan', return_date = now()
    where id = p_id returning * into v_row;
  else
    raise exception 'INVALID_ACTION';
  end if;
  return v_row;
end;
$$;

revoke execute on function public.borrow_book(uuid) from public, anon;
revoke execute on function public.update_borrowing(uuid, text) from public, anon;
grant execute on function public.borrow_book(uuid) to authenticated;
grant execute on function public.update_borrowing(uuid, text) to authenticated;
