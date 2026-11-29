-- 0007_ai_functions.sql
create or replace function public.match_books(
  query_embedding extensions.vector(1536),
  p_model text,
  p_threshold float default 0.5,
  p_count int default 10
)
returns table (book_id uuid, similarity float)
language sql
stable
set search_path = public, extensions
as $$
  select e.book_id,
         1 - min(e.embedding_vector <=> query_embedding) as similarity
  from public.book_embeddings e
  join public.books b on b.id = e.book_id
  where e.embedding_model = p_model
    and b.deleted_at is null
    and b.indexing_status in ('siap','terbatas')
  group by e.book_id
  having 1 - min(e.embedding_vector <=> query_embedding) >= p_threshold
  order by similarity desc
  limit p_count;
$$;

create or replace function public.recommend_books(
  p_user_id uuid,
  p_model text,
  p_count int default 8
)
returns table (book_id uuid, similarity float)
language sql
stable
set search_path = public, extensions
as $$
  with history as (
    select distinct br.book_id from public.borrowings br where br.user_id = p_user_id
  ),
  taste as (
    select avg(e.embedding_vector) as v
    from public.book_embeddings e
    join history h on h.book_id = e.book_id
    where e.chunk_index = 0 and e.embedding_model = p_model
  )
  select e.book_id, 1 - (e.embedding_vector <=> t.v) as similarity
  from public.book_embeddings e
  cross join taste t
  join public.books b on b.id = e.book_id
  where t.v is not null
    and e.chunk_index = 0
    and e.embedding_model = p_model
    and b.deleted_at is null
    and not exists (select 1 from history h where h.book_id = e.book_id)
  order by e.embedding_vector <=> t.v
  limit p_count;
$$;

-- Hanya server (secret key) yang boleh menjalankan fungsi AI
revoke execute on function public.match_books(extensions.vector, text, float, int) from public, anon, authenticated;
revoke execute on function public.recommend_books(uuid, text, int) from public, anon, authenticated;
grant execute on function public.match_books(extensions.vector, text, float, int) to service_role;
grant execute on function public.recommend_books(uuid, text, int) to service_role;
