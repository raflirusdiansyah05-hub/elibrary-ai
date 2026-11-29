# E-Library AI

Platform perpustakaan digital berbasis Artificial Intelligence (semantic search, rekomendasi berbasis riwayat pinjaman, peminjaman e-book PDF/EPUB, dan pembaca terintegrasi di browser) dengan autentikasi Single Sign-On (SSO) Google.

Dibangun dengan arsitektur **monolith modular serverless**: Next.js 16 (App Router, TypeScript `strict: true`, Tailwind CSS v4 + shadcn/ui), Supabase (PostgreSQL + `pgvector`, Auth, Storage), dan Gemini API (`gemini-embedding-2`, 1536 dimensi).

---

## Prasyarat

- Node.js `>= 20.9`
- Akun [Supabase](https://supabase.com/) (region Singapore / `ap-southeast-1`)
- Akun [Google Cloud Console](https://console.cloud.google.com/) (untuk OAuth 2.0)
- API Key [Google AI Studio](https://aistudio.google.com/) (`GEMINI_API_KEY`)

---

## Cara Menjalankan Lokal

1. **Install dependency:**
   ```bash
   npm install
   ```

2. **Siapkan environment variables:**
   Salin `.env.example` menjadi `.env.local` dan lengkapi nilainya:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SECRET_KEY=sb_secret_...
   EMBEDDING_PROVIDER=mock   # 'mock' untuk dev lokal | 'gemini' untuk AI nyata
   GEMINI_API_KEY=...
   EMBEDDING_MODEL=gemini-embedding-2
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

---

## Urutan Migration Database Supabase

Jalankan isi berkas SQL berikut secara **berurutan** di **Supabase Dashboard → SQL Editor**:

1. `supabase/migrations/0001_extensions_roles.sql`
2. `supabase/migrations/0002_users.sql`
3. `supabase/migrations/0003_catalog.sql`
4. `supabase/migrations/0004_embeddings.sql`
5. `supabase/migrations/0005_borrowings.sql`
6. `supabase/migrations/0006_borrowing_functions.sql`
7. `supabase/migrations/0007_ai_functions.sql`
8. `supabase/migrations/0008_grants_rls.sql`
9. `supabase/migrations/0009_storage.sql`
10. `supabase/seed.sql` (kategori awal)

Untuk memperbarui tipe TypeScript database setelah perubahan skema:
```bash
npx supabase gen types typescript --project-id <PROJECT_ID> > types/database.ts
```

---

## Setup Google OAuth (SSO)

1. Di **Google Cloud Console → APIs & Services → Credentials**, buat **OAuth 2.0 Client ID** (Web application) dan tambahkan Authorized Redirect URI:
   ```
   https://<SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback
   ```
2. Di **Supabase Dashboard → Authentication → Providers**:
   - Matikan provider **Email** agar SSO Google menjadi satu-satunya cara masuk.
   - Aktifkan provider **Google** dan masukkan Client ID serta Client Secret.
3. Di **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**, daftarkan:
   - `http://localhost:3000/api/v1/auth/sso/callback` (lokal)
   - `https://<DOMAIN_VERCEL>/api/v1/auth/sso/callback` (production)

---

## Membuat Administrator Pertama

Setelah login SSO Google pertama kali (otomatis terdaftar sebagai peran `anggota`), promosikan akun tersebut menjadi `administrator` di **Supabase SQL Editor**:

```sql
update public.users
set role_id = 3
where email = 'email-admin@contoh.com';
```

*(Nilai `role_id`: `1` = `anggota`, `2` = `pustakawan`, `3` = `administrator`.)*

---

## Skrip Pengujian & Evaluasi

| Perintah | Deskripsi |
|---|---|
| `npm test` | Menjalankan seluruh unit test Vitest (`requireRole`, `chunk`, `MockEmbeddingProvider`, `search`, `recommendations`, `borrowing/rules`) |
| `npm run lint` | Menjalankan ESLint |
| `npm run typecheck` | Menjalankan `tsc --noEmit` |
| `npm run build` | Build production Next.js |
| `node --experimental-strip-types scripts/seed-demo-books.ts` | Mengunggah & mengindeks 8 buku demo berlisensi terbuka dengan Gemini |
| `node --experimental-strip-types scripts/evaluate-search.ts` | Evaluasi relevansi 20 kueri uji ke `docs/evaluasi-pencarian.md` |
| `node --experimental-strip-types scripts/verify-db-security.ts` | Uji batas keamanan RLS & Storage privat |
| `node --experimental-strip-types scripts/load-test.ts` | Uji beban 50 koneksi bersamaan dengan `autocannon` |
