-- 0002_users.sql
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email varchar(255) not null unique,
  full_name varchar(255) not null,
  role_id int not null default 1 references public.roles(id),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.allowed_domains)
     and not exists (
       select 1 from public.allowed_domains d
       where d.domain = lower(split_part(new.email, '@', 2))
     )
  then
    raise exception 'DOMAIN_NOT_ALLOWED';
  end if;

  insert into public.users (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.current_role_name()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select r.role_name::text
  from public.users u
  join public.roles r on r.id = u.role_id
  where u.id = auth.uid();
$$;
