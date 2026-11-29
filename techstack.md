# techstack.md — E-Library AI

> Baca `prd.md` dan `design.md` terlebih dahulu. File ini adalah batasan teknis WAJIB: arsitektur, stack, skema database, API, dan integrasi AI. Untuk aturan kerja AI coding agent, lihat `agent.md`.

---

## 1. Overview & Architectural Philosophy

**Monolith modular serverless:** satu aplikasi Next.js untuk frontend dan API, Supabase untuk database, auth, dan storage, serta Gemini API untuk embedding.

1. **Sederhana untuk tim kecil / AI agent** — satu bahasa (TypeScript), satu repo, satu deployment.
2. **Backend-as-a-Service** — auth dan RLS memakai komponen yang sudah teruji.
3. **Tanpa server model** — AI dipanggil lewat API. Tidak ada Python, PyTorch, atau pelatihan model.

```
[Browser] ⇄ [Next.js di Vercel] ⇄ [Supabase: Postgres + pgvector, Auth, Storage]
                    │
                    └──────────────► [Gemini API: embedding]
[Supabase Auth] ⇄ [Google (OpenID Connect)]
```

---

## 2. Tech Stack Specification

### 2.1 Bahasa & Framework

| Layer | Pilihan | Fungsi |
|---|---|---|
| Framework | **Next.js 16+ (App Router)**, TypeScript, Node.js 20.9+ | Frontend + Route Handlers |
| Styling | **Tailwind CSS v4** + **shadcn/ui** | Token desain `design.md`, didefinisikan di `globals.css` |
| Database | **Supabase PostgreSQL** + ekstensi **pgvector** | Data relasional dan vektor |
| Auth | **Supabase Auth** + `@supabase/ssr`, provider **Google** | SSO OpenID Connect, sesi lewat cookie |
| Storage | **Supabase Storage** (bucket privat) | File PDF/EPUB |
| DB client | `@supabase/supabase-js` (tanpa ORM) | Tipe dari `supabase gen types typescript` |
| AI | **Gemini API** via `@google/genai`, model `gemini-embedding-2`, 1536 dimensi | Embedding buku dan kueri |
| Validasi & Form | **Zod**, **React Hook Form**, `@hookform/resolvers` | Validasi schema |
| Ekstraksi teks | `unpdf` (PDF); `jszip` + `node-html-parser` (EPUB) | Di server saat indexing |
| Pembaca | `react-pdf` (PDF), `react-reader` (EPUB) | Baca di browser |
| Ikon | `lucide-react` | Sesuai `design.md` |
| Pengaman modul server | `server-only` | Mencegah kode berisi secret ikut ke client |
| Test | **Vitest**; `autocannon` (uji beban) | Unit test dan kinerja |
| Hosting | **Vercel** (deploy dari GitHub), region fungsi `sin1` (Singapura) | Supabase juga di region Singapura agar latensi rendah |

Saat inisialisasi, pasang versi stabil terbaru dan cek dokumentasi resmi tiap library sebelum memakai API-nya.

### 2.2 Struktur Direktori (WAJIB)

```
elibrary-ai/
├── app/
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── login/page.tsx
│   │   ├── privacy-policy/page.tsx
│   │   └── terms/page.tsx
│   ├── (app)/                          # semua halaman butuh login
│   │   ├── layout.tsx                  # navigasi sesuai peran
│   │   ├── beranda/page.tsx
│   │   ├── cari/page.tsx
│   │   ├── katalog/page.tsx
│   │   ├── buku/[id]/page.tsx
│   │   ├── pinjaman/page.tsx
│   │   ├── baca/[id]/page.tsx          # id = borrowing id
│   │   ├── profil/page.tsx
│   │   ├── pustakawan/koleksi/page.tsx
│   │   ├── pustakawan/koleksi/baru/page.tsx
│   │   ├── pustakawan/koleksi/[id]/page.tsx
│   │   ├── pustakawan/kategori/page.tsx
│   │   └── admin/pengguna/page.tsx
│   ├── api/v1/
│   │   ├── auth/sso/callback/route.ts
│   │   ├── books/route.ts
│   │   ├── books/[id]/route.ts
│   │   ├── ai/semantic-search/route.ts
│   │   ├── ai/recommendations/route.ts
│   │   ├── borrowings/route.ts
│   │   ├── borrowings/[id]/route.ts
│   │   ├── borrowings/[id]/read/route.ts
│   │   ├── catalog/upload/route.ts
│   │   ├── catalog/[id]/route.ts
│   │   ├── catalog/[id]/index/route.ts
│   │   ├── categories/route.ts
│   │   ├── admin/users/route.ts
│   │   └── admin/users/[id]/role/route.ts
│   ├── layout.tsx
│   └── globals.css
├── proxy.ts                            # pengganti middleware.ts di Next.js 16
├── components/
│   ├── ui/                             # shadcn/ui
│   ├── shared/                         # BookCard, BookCover, LoanBadge, IndexStatusBadge, EmptyState, BottomNav, Sidebar
│   ├── search/                         # SearchBar, SearchResultCard, FallbackBanner
│   ├── catalog/                        # FileUploader, BookForm
│   └── reader/                         # PdfReader, EpubReader
├── lib/
│   ├── supabase/                       # client.ts, server.ts, admin.ts, proxy.ts
│   ├── auth/                           # require-role.ts
│   ├── ai/                             # types.ts, gemini-provider.ts, mock-provider.ts, index.ts
│   ├── indexing/                       # extract-pdf.ts, extract-epub.ts, chunk.ts, index-book.ts
│   ├── search/                         # semantic-search.ts, keyword-search.ts
│   ├── borrowing/                      # rules.ts
│   ├── validations/
│   └── constants.ts
├── types/database.ts
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── scripts/                            # evaluate-search.ts, load-test.ts
├── public/images/
├── .env.example
└── README.md
```

### 2.3 Skema Database

Jalankan berurutan sebagai file terpisah di `supabase/migrations/`. Nama tabel mengikuti ERD proposal. `public.users` berbeda dari `auth.users` milik Supabase.

```sql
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

-- 0009_storage.sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('books', 'books', false, 20971520,
        array['application/pdf','application/epub+zip'])
on conflict (id) do nothing;

create policy books_bucket_upload on storage.objects
  for insert to authenticated
  with check (bucket_id = 'books' and public.current_role_name() = 'pustakawan');
-- Tidak ada policy baca: file hanya diakses lewat signed URL yang dibuat server.
```

**Tambahan di luar ERD proposal:** `allowed_domains`; kolom `indexing_status`, `indexing_error`, `deleted_at`, timestamp di `books`; `file_format` di `book_files`; `chunk_index`, `embedding_model` di `book_embeddings`; `extension_count` di `borrowings`.

**`seed.sql`:** minimal 5 kategori. Administrator pertama dibuat manual setelah login SSO sekali:

```sql
update public.users set role_id = 3 where email = 'ganti-dengan-email-admin@contoh.com';
```

### 2.4 Daftar API Routes

| Method | Endpoint | Akses | Deskripsi |
|---|---|---|---|
| GET | `/api/v1/auth/sso/callback` | Publik | Tukar `code` menjadi sesi, redirect sesuai peran |
| GET | `/api/v1/books` | Semua peran | Query: `q`, `category_id`, `page`, `page_size` (maks. 24) |
| GET | `/api/v1/books/[id]` | Semua peran | Detail buku |
| POST | `/api/v1/ai/semantic-search` | Anggota, Admin | `{ query: string }` (3–300 karakter) |
| GET | `/api/v1/ai/recommendations` | Anggota | `{ basis: 'riwayat' \| 'terbaru', books }` |
| GET | `/api/v1/borrowings` | Anggota (milik sendiri) | Aktif dan riwayat |
| POST | `/api/v1/borrowings` | Anggota | `{ book_id }` |
| PATCH | `/api/v1/borrowings/[id]` | Anggota (pemilik) | `{ action: 'extend' \| 'return' }` |
| GET | `/api/v1/borrowings/[id]/read` | Anggota (pemilik, aktif) | Signed URL berlaku 5 menit |
| POST | `/api/v1/catalog/upload` | Pustakawan | Metadata + `file_path` hasil unggah ke Storage |
| POST | `/api/v1/catalog/[id]/index` | Pustakawan | Jalankan atau ulangi pemrosesan AI |
| PATCH, DELETE | `/api/v1/catalog/[id]` | Pustakawan | Ubah / hapus buku |
| GET, POST | `/api/v1/categories` | GET: semua peran; POST: Pustakawan | Kategori |
| PATCH, DELETE | `/api/v1/categories?id=` | Pustakawan | Hapus ditolak jika masih dipakai buku |
| GET | `/api/v1/admin/users` | Administrator | Query: `q`, `page` |
| PATCH | `/api/v1/admin/users/[id]/role` | Administrator | `{ role_name }`; tolak jika `id` milik sendiri |

Format response: `{ data: ... }` atau `{ error: { message, code } }`. Status: 400 (input), 401 (belum login), 403 (peran salah), 404, 409 (aturan bisnis), 500, 503 (AI tidak tersedia).

### 2.5 Environment Variables (`.env.example`)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=   # sb_publishable_..., aman di client
SUPABASE_SECRET_KEY=                    # sb_secret_..., RAHASIA, server saja
EMBEDDING_PROVIDER=mock                 # 'mock' (dev) | 'gemini' (production)
GEMINI_API_KEY=                         # RAHASIA, server saja
EMBEDDING_MODEL=gemini-embedding-2
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- Gunakan publishable dan secret key. Key lama `anon`/`service_role` dijadwalkan usang oleh Supabase pada akhir 2026.
- Client ID dan Client Secret Google dimasukkan di dashboard Supabase (Auth → Providers → Google), **bukan** di env aplikasi.

---

## 3. Detailed Program Flow

### 3.1 Unggah dan Indexing Buku
```
[Browser Pustakawan]
  │ 1. Validasi format dan ukuran
  │ 2. Unggah file langsung ke Storage 'books' (path: {uuid}.{ext})
  ▼
[POST /api/v1/catalog/upload]
  │ 3. Cek peran, validasi Zod, pastikan file ada di Storage
  │ 4. Insert books (indexing_status 'belum') + book_files
  ▼
[Browser] → [POST /api/v1/catalog/[id]/index]   (maxDuration = 300)
  │ 5. status 'diproses'
  │ 6. Unduh file, ekstrak teks, potong jadi chunk
  │ 7. Panggil getEmbeddingProvider().embedDocuments()
  │ 8. Ganti baris book_embeddings milik buku + model tersebut
  │ 9. status 'siap' | 'terbatas' (teks tidak terbaca) | 'gagal'
```
File dikirim langsung dari browser ke Storage karena body request Vercel Function dibatasi 4,5 MB.

### 3.2 Pencarian Semantik
```
[Browser] → POST /api/v1/ai/semantic-search { query }
  │ 1. Cek sesi dan peran, validasi
  │ 2. embedQuery(query)
  │ 3. rpc match_books (client admin)
  │ 4. Ambil metadata buku, pertahankan urutan skor
  │ 5. Catat durasi di log server
  ▼
{ data: { mode: 'semantik', results: [...] } }
Jika langkah 2 atau 3 gagal/timeout 1,5 detik → keyword search → { mode: 'kata_kunci', results }
Jika hasil kosong → "Buku tidak ditemukan secara kontekstual" + tautan ke Katalog
```

### 3.3 Pinjam dan Baca
```
POST /api/v1/borrowings → rpc borrow_book (sesi user) → 201
GET  /api/v1/borrowings/[id]/read → cek pemilik + status 'dipinjam' + due_date > now()
     → client admin membuat signed URL 300 detik → reader memuat file
```

---

## 4. Program Execution Breakdown

### 4.1 Pola Wajib Setiap Route Handler
```
1. Ambil user dari Supabase server client dan verifikasi token (getClaims / getUser).
   JANGAN percaya getSession() di server.
2. requireRole([...]) dari lib/auth
3. Validasi input dengan Zod
4. Jalankan logic dari lib/
5. Kembalikan format response konsisten
```

### 4.2 Autentikasi dan Hak Akses
```ts
await supabase.auth.signInWithOAuth({
  provider: "google",
  options: { redirectTo: `${SITE_URL}/api/v1/auth/sso/callback` },
});
// callback: await supabase.auth.exchangeCodeForSession(code)
```
- Matikan provider Email di dashboard Supabase agar SSO satu-satunya jalan masuk.
- Daftarkan URL callback di Supabase (Redirect URLs) dan URL callback Supabase di Google Cloud Console.
- Jika callback membawa error, redirect ke `/login?error=...`. Penolakan domain oleh trigger bisa tampil sebagai error database umum dari Supabase, jadi tampilkan pesan: "Akun tidak dapat didaftarkan. Pastikan Anda memakai email yang diizinkan."
- Daftar `allowed_domains` hanya berlaku untuk pendaftaran baru.

`proxy.ts` menyegarkan sesi dan mengarahkan halaman. Ini bukan satu-satunya pengaman: handler dan RLS tetap memeriksa.

| Halaman | Anggota | Pustakawan | Administrator |
|---|---|---|---|
| `/katalog`, `/buku/[id]`, `/profil` | ya | ya | ya |
| `/cari` | ya | tidak | ya |
| `/beranda`, `/pinjaman`, `/baca/[id]` | ya | tidak | tidak |
| `/pustakawan/*` | tidak | ya | tidak |
| `/admin/*` | tidak | tidak | ya |
| Halaman awal setelah login | `/beranda` | `/pustakawan/koleksi` | `/admin/pengguna` |

Tombol "Pinjam" hanya tampil untuk Anggota.

### 4.3 Aturan Peminjaman
- Konstanta tampilan di `lib/borrowing/rules.ts`; penegakan di fungsi SQL.
- Pinjaman lewat jatuh tempo dianggap berakhir **saat dibaca** (`due_date <= now()`), tanpa cron. Kolom `status` diperbarui saat anggota meminjam lagi.
- Kode error SQL dipetakan: `FORBIDDEN`→403, `BOOK_NOT_FOUND`/`NOT_FOUND`→404, `ALREADY_BORROWED`/`LIMIT_REACHED`/`EXTENSION_LIMIT`/`NOT_ACTIVE`→409.
- Hapus buku: tolak (409) jika ada pinjaman aktif; jika tidak, isi `deleted_at`, hapus embedding, baris `book_files`, dan file di Storage. Riwayat pinjaman tetap ada.

### 4.4 Indexing (Ekstraksi dan Chunking)
- **Chunk 0:** `Judul, Penulis, Kategori, Sinopsis`. Selalu dibuat, dipakai juga untuk rekomendasi.
- **Chunk isi:** sekitar 2.000 karakter, tumpang tindih 200, dipotong di batas paragraf/kalimat.
- **Batas:** `MAX_CHUNKS_PER_BOOK = 40` (termasuk chunk 0). Jika lebih, ambil sampel merata dari awal sampai akhir buku. Tujuannya menjaga kuota API dan ukuran database gratis (500 MB).
- Teks hasil ekstraksi < 500 karakter → hanya chunk 0, status `terbatas`.
- Kirim per batch (`EMBED_BATCH_SIZE = 20`). Saat HTTP 429, ulangi maksimal 3 kali dengan jeda bertambah; jika tetap gagal, status `gagal` + pesan.
- Jangan menghapus embedding lama sebelum embedding baru berhasil dibuat.
- Perubahan judul/penulis/kategori/sinopsis → tandai `belum` dan langsung jalankan proses ulang (buku berstatus selain `siap`/`terbatas` tidak muncul di pencarian semantik).

### 4.5 AI Provider Abstraction (Mock ↔ Gemini)

```ts
// lib/ai/types.ts
export interface EmbeddingProvider {
  readonly model: string;
  readonly searchThreshold: number;
  embedQuery(query: string): Promise<number[]>;
  embedDocuments(title: string, chunks: string[]): Promise<number[][]>;
}
```

```ts
// lib/ai/gemini-provider.ts
import "server-only";
import { GoogleGenAI } from "@google/genai";
import type { EmbeddingProvider } from "./types";

const DIMENSIONS = 1536;

export class GeminiEmbeddingProvider implements EmbeddingProvider {
  readonly searchThreshold = 0.5; // nilai awal, WAJIB dikalibrasi (Bagian 4.8)
  private ai: GoogleGenAI;

  constructor(apiKey: string, readonly model: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async embedQuery(query: string): Promise<number[]> {
    const [vector] = await this.embed([`task: search result | query: ${query}`]);
    return vector;
  }

  async embedDocuments(title: string, chunks: string[]): Promise<number[][]> {
    return this.embed(chunks.map((text) => `title: ${title} | text: ${text}`));
  }

  private async embed(texts: string[]): Promise<number[][]> {
    // Setiap teks dibungkus objek content sendiri agar menghasilkan vektor terpisah.
    const response = await this.ai.models.embedContent({
      model: this.model,
      contents: texts.map((text) => ({ parts: [{ text }] })),
      config: { outputDimensionality: DIMENSIONS },
    });

    const vectors = (response.embeddings ?? []).map((e) => e.values ?? []);
    if (vectors.length !== texts.length || vectors.some((v) => v.length !== DIMENSIONS)) {
      throw new Error("Respons embedding tidak sesuai");
    }
    return vectors;
  }
}
```

- `gemini-embedding-2` tidak memakai parameter `taskType`; instruksi tugas ditulis sebagai prefix teks seperti di atas.
- **Mock Provider** (`model = "mock-v1"`, `searchThreshold = 0.1`): vektor deterministik 1536 dimensi dari hash kata, dinormalisasi. Gunanya agar alur bisa diuji tanpa kuota API. Mutunya bukan pencarian semantik.
- Kolom `embedding_model` memisahkan vektor mock dan asli. **Vektor dari model berbeda tidak boleh dibandingkan.** Ganti model berarti indexing ulang semua buku.
- `lib/ai/index.ts` mengekspor `getEmbeddingProvider()`; hanya itu yang boleh diimpor dari luar `lib/ai/`.

```ts
export function getEmbeddingProvider(): EmbeddingProvider {
  if (process.env.EMBEDDING_PROVIDER === "gemini") {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY belum diisi");
    return new GeminiEmbeddingProvider(key, process.env.EMBEDDING_MODEL ?? "gemini-embedding-2");
  }
  return new MockEmbeddingProvider();
}
```

### 4.6 Rekomendasi
1. Panggil `recommend_books(user_id, model)`. `user_id` diambil dari sesi, **bukan** dari input client.
2. Rata-rata vektor chunk 0 dari buku yang pernah dipinjam menjadi profil minat.
3. Jika hasil kosong, kembalikan 8 buku terbaru dengan `basis: 'terbaru'`.

### 4.7 Keamanan
- `lib/supabase/admin.ts` (secret key) memakai `import "server-only"`, dan hanya dipanggil setelah cek peran.
- `file_path` dari client divalidasi dengan pola `^[0-9a-f-]{36}\.(pdf|epub)$`.
- Validasi tipe file di server lewat byte awal (`%PDF`, atau ZIP berisi `mimetype` EPUB).
- Jangan menyalin isi HTML dari EPUB ke halaman aplikasi tanpa sandbox reader.
- Batasi pencarian per pengguna (mis. 20 kueri per menit) untuk menjaga kuota. Implementasi in-memory cukup untuk MVP, dengan catatan tidak berlaku lintas instance.

### 4.8 Evaluasi Relevansi
`scripts/evaluate-search.ts` menjalankan 20 kueri uji (`kueri → judul yang diharapkan`), melaporkan persentase top-3 dan distribusi skor. Gunakan hasilnya untuk menetapkan `searchThreshold`. Simpan hasil di `docs/evaluasi-pencarian.md` untuk bahan presentasi.

### 4.9 Uji Kinerja
- `scripts/load-test.ts` dengan `autocannon`: 50 koneksi bersamaan ke endpoint pencarian dengan sesi uji, dijalankan terhadap deployment uji. Nonaktifkan rate limit hanya di lingkungan uji.
- Paket gratis Gemini punya batas request, sehingga 50 request bersamaan bisa ditolak (429). Cek kuota di Google AI Studio. Jalankan uji dengan paket berbayar, atau uji infrastruktur memakai Mock Provider dan **laporkan terus terang** bahwa waktu API AI tidak termasuk.
- Fallback kata kunci dihitung terpisah, tidak boleh dilaporkan sebagai keberhasilan pencarian semantik.

---

## 5. Deployment

1. Buat project Supabase (region Singapura), jalankan migration dan seed.
2. Buat OAuth Client di Google Cloud Console, pasang di Supabase.
3. Ambil `GEMINI_API_KEY` dari Google AI Studio.
4. Push ke GitHub, hubungkan Vercel, isi env, set region `sin1`.
5. Set `EMBEDDING_PROVIDER=gemini`, indexing ulang seluruh koleksi.
6. Sebelum demo: pastikan project Supabase tidak ter-pause (paket gratis di-pause setelah 1 minggu tidak aktif).

### 5.1 Batas Paket Gratis

| Sumber daya | Batas | Dampak desain |
|---|---|---|
| Database Supabase | 500 MB | Maks. 40 chunk per buku, koleksi demo 50–100 buku |
| Storage Supabase | 1 GB, file maks. 50 MB | File dibatasi 20 MB; total koleksi harus < 1 GB |
| Gemini API | Kuota per menit/hari; konten dipakai untuk peningkatan produk | Batch + retry; hanya buku berlisensi terbuka |
| Vercel Hobby | Body 4,5 MB, durasi fungsi maks. 300 detik | Unggah langsung ke Storage; indexing per buku |

Angka batas dapat berubah. Verifikasi di halaman resmi sebelum demo.
