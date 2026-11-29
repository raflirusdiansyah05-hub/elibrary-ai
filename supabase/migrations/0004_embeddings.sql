-- 0004_embeddings.sql
create table public.book_embeddings (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  chunk_index int not null,              -- 0 = chunk metadata (judul, penulis, kategori, sinopsis)
  content_chunk text not null,
  embedding_vector extensions.vector(1536) not null,
  embedding_model text not null,
  created_at timestamptz not null default now(),
  unique (book_id, embedding_model, chunk_index)
);
create index idx_embeddings_model on public.book_embeddings(embedding_model, book_id);
-- Sengaja belum memakai indeks HNSW: untuk ribuan baris, pencarian eksak cepat dan akurat.
-- Tambahkan indeks HNSW (vector_cosine_ops) hanya jika data sudah puluhan ribu baris dan NF-01 terancam.
