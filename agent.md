# agent.md — E-Library AI

> Aturan operasional untuk AI Coding Agent. Dokumen ini mengasumsikan `prd.md`, `design.md`, dan `techstack.md` sudah dibaca. Jika instruksi pengguna bertentangan dengan dokumen ini, klarifikasi dulu. Jangan berimprovisasi di luar spesifikasi.

---

## 1. Project Overview & Workflow

**Urutan membaca (WAJIB):**
1. `prd.md` — masalah, tujuan, cakupan.
2. `design.md` — aturan visual.
3. `techstack.md` — arsitektur, database, API, AI.
4. `agent.md` — aturan kerja.

**Sebelum menulis kode:**
1. Tentukan fase di Master Task List (Bagian 8).
2. Tulis rencana singkat: file yang dibuat/diubah dan bagian dokumen rujukannya.
3. Pastikan sesuai fase saat ini. **Jangan mengerjakan fase berikutnya sebelum fase sebelumnya selesai dan berfungsi.**
4. Baru menulis kode.

Metode proyek mengikuti **Waterfall** sesuai proposal: fase berurutan, tiap fase ditutup dengan verifikasi. Jika di fase lanjut ditemukan kesalahan desain, laporkan dan perbarui dokumen terkait dulu, baru ubah kode.

Jika instruksi memperluas scope di luar `prd.md` Bagian 7, sampaikan secara eksplisit sebelum eksekusi.

---

## 2. Mandatory Skills

| Area | Praktik Wajib |
|---|---|
| **Frontend** | App Router (Server vs Client Component), mobile-first, shadcn/ui secara idiomatik |
| **Backend** | Validasi Zod, error handling terstruktur, data client tidak dipercaya |
| **Database** | Migration aman, RLS ketat, memahami `security definer` dan grant |
| **Keamanan** | Beda publishable key dan secret key, otorisasi di setiap endpoint |
| **AI** | Embedding, cosine similarity, penanganan kuota/rate limit, tidak mencampur vektor antar model |
| **Dokumen** | Menelusuri rujukan silang antar file |

---

## 3. Architecture & Data Flow

- Struktur folder WAJIB mengikuti `techstack.md` Bagian 2.2.
- `components/` **tidak boleh** query database langsung. Akses data lewat `lib/supabase/` dari Server Component atau Route Handler.
- AI **hanya** diakses lewat `getEmbeddingProvider()` dari `lib/ai/index.ts`.
- `lib/ai/` dan `lib/supabase/admin.ts` hanya untuk server (`import "server-only"`).
- Client admin (secret key) hanya dipakai untuk: fungsi AI, tulis embedding, cek/unduh/hapus file, signed URL, ubah peran. Selalu setelah cek peran.
- Aturan pinjam ditegakkan di fungsi SQL. Jangan memindahkannya hanya ke TypeScript.
- `lib/indexing/chunk.ts` dan `lib/borrowing/rules.ts` adalah fungsi murni tanpa akses database.
- Aliran data: Client → Route Handler → Supabase / Gemini → Route Handler → Client. Pengecualian: unggah file langsung ke Storage dan alur redirect SSO.

---

## 4. Code Quality & Coding Standards

- Satu file/fungsi satu tanggung jawab. Route handler memanggil `lib/`, tidak memuat logic panjang.
- File melebihi ~250–300 baris: evaluasi untuk dipecah. (Migration SQL dikecualikan.)
- TypeScript `strict: true`. Dilarang `any` tanpa komentar alasan.
- Penamaan: `kebab-case` file/folder, `PascalCase` komponen, `camelCase` fungsi/variabel, `snake_case` database dan field API.
- Setiap route handler memvalidasi body, query, dan parameter dengan Zod dari `lib/validations/`.
- Format error: `{ error: { message, code } }`. Jangan membocorkan pesan error database atau stack trace ke client.
- Server Component secara default; `"use client"` hanya jika butuh interaktivitas.
- Tipe database dibuat ulang (`supabase gen types typescript`) setiap ada migration baru.

---

## 5. Design, Animation, & Anti-Slop Rules

- Patuh penuh pada `design.md`.
- Warna WAJIB lewat token; dilarang hex baru di komponen.
- **Tidak ada dark theme.**
- Uji tiap halaman di 360px dan 1280px sebelum dianggap selesai.
- Animasi hanya yang ada di `design.md` Bagian 7.
- Semua aturan Anti-Slop (`design.md` Bagian 9) adalah **hard constraint**.
- Setiap daftar punya state loading, kosong, dan error.
- Ikon fungsional dari `lucide-react`, bukan emoji.

---

## 6. Documentation, Performance, & Testing

- Komentar singkat berisi tujuan dan asumsi untuk fungsi non-trivial (`lib/ai/`, `lib/indexing/`, `lib/search/`).
- `README.md` berisi cara menjalankan lokal, urutan migration, setup Google OAuth, dan cara membuat admin pertama.
- **Performa:** hindari query N+1, pagination di katalog, koleksi, dan pengguna; muat reader secara dinamis.
- **Unit test (WAJIB):** chunking (batas 40, sampling merata, teks kosong), pemetaan error pinjaman, perhitungan sisa hari, Mock Provider, `requireRole`.
- **Uji database (WAJIB):** sebagai anggota, coba ubah `role_id` sendiri, insert `borrowings` langsung, baca `book_embeddings`, panggil `match_books`, dan unduh file tanpa pinjaman. **Semuanya harus gagal.** Uji juga pinjaman ke-4 dan perpanjangan ke-2.
- **Uji penerimaan:** empat skenario di `prd.md` Bagian 10.
- Dilarang mengarang hasil uji. Catat angka yang benar-benar terukur, termasuk yang gagal.

---

## 7. Do Not Use & Decision Framework

### 7.1 Daftar Hitam
- **Prisma** atau ORM lain.
- **CSS-in-JS**.
- **Redux/Zustand**.
- **jQuery** atau manipulasi DOM manual.
- **localStorage/sessionStorage untuk token auth**.
- **Auth buatan sendiri**, form password, atau registrasi email.
- **Key legacy** `anon`/`service_role` pada kode baru.
- **`middleware.ts`** (gunakan `proxy.ts`).
- **Backend terpisah** (NestJS, Express, FastAPI) atau menjalankan model lokal (PyTorch, Transformers).
- **Vector database eksternal** (Pinecone, Weaviate, dsb.); pgvector sudah cukup.
- **LLM/chatbot** untuk fitur di luar embedding.
- **Dark mode**, **emoji sebagai ikon**.
- **Buku berhak cipta tanpa izin** sebagai data demo.
- Dependency baru di luar `techstack.md` Bagian 2.1 tanpa mencatatnya dulu di sana.

### 7.2 Decision Framework
1. Cek dulu apakah sudah diatur di dokumen.
2. Jika tidak diatur, pilih solusi paling sederhana yang konsisten dengan stack.
3. `prd.md` menentukan **apa dan mengapa**; `design.md` **tampilan**; `techstack.md` **cara membangun** (rujukan akhir untuk teknis).
4. Perluasan scope: **berhenti dan tanyakan**.
5. Antara fitur ekstra dan sesuai spesifikasi, pilih sesuai spesifikasi.
6. Jika API library atau layanan berbeda dari yang tertulis (versi berubah), cek dokumentasi resmi, laporkan perbedaannya, dan perbarui `techstack.md`.

---

## 8. Task Tracking Rules

Catat progres di `TASKS.md` (root proyek) dengan menyalin daftar di bawah. Centang `[x]` HANYA setelah item **selesai DAN diuji berjalan**.

- Perbarui setiap satu item selesai.
- Jangan menandai fase selesai jika kriteria "Selesai jika" belum terpenuhi.
- Item yang ditunda dicatat alasannya, tidak dihapus.
- Commit merujuk fase, mis. `feat(fase-3): unggah dan indexing buku`.

### Master Task List

**Fase 0 — Setup Proyek**
- [ ] Inisialisasi Next.js (App Router, TypeScript, Tailwind v4) sesuai `techstack.md` Bagian 2.2.
- [ ] Install dependency Bagian 2.1.
- [ ] Buat `.env.example` sesuai `techstack.md` Bagian 2.5; pastikan `.env.local` ada di `.gitignore`.
- [ ] Buat project Supabase, jalankan migration 0001–0009, jalankan seed.
- [ ] Generate `types/database.ts`.
- [ ] Push ke GitHub, hubungkan Vercel, deploy awal.
- **Selesai jika:** aplikasi ter-deploy tanpa error dan terhubung ke Supabase.

**Fase 1 — Design System & Halaman Publik**
- [ ] Token warna dan font di `globals.css`.
- [ ] Komponen dasar shadcn/ui: Button, Input, Card, Badge, Dialog, Dropdown, Table, Toast, Skeleton.
- [ ] Landing, Login, Kebijakan Privasi, Syarat Ketentuan.
- [ ] Uji 360px dan 1280px.
- **Selesai jika:** halaman publik bisa dinavigasi dan sesuai `design.md`.

**Fase 2 — SSO & RBAC**
- [ ] `lib/supabase/` (client, server, admin, proxy).
- [ ] Konfigurasi Google OAuth; matikan provider Email.
- [ ] Callback SSO, logout, `proxy.ts`, `requireRole`.
- [ ] Layout navigasi per peran, halaman Profil.
- [ ] Halaman dan API Pengguna (ubah peran).
- [ ] Uji pembatasan domain dan matriks akses `techstack.md` Bagian 4.2.
- **Selesai jika:** ketiga peran bisa masuk dan hanya mengakses halaman miliknya.

**Fase 3 — Katalog & Indexing AI**
- [ ] CRUD kategori.
- [ ] FileUploader + `POST /api/v1/catalog/upload`.
- [ ] Ekstraksi PDF/EPUB dan chunking + unit test.
- [ ] `lib/ai/` (Mock dan Gemini).
- [ ] Endpoint indexing, status, proses ulang.
- [ ] Ubah dan hapus buku.
- [ ] Halaman Katalog dan Detail Buku.
- **Selesai jika:** buku yang diunggah tampil di katalog dan berstatus "Siap dicari" atau "Hanya metadata".

**Fase 4 — Pencarian Semantik & Rekomendasi**
- [ ] `POST /api/v1/ai/semantic-search` + fallback kata kunci.
- [ ] Halaman Pencarian dan Beranda.
- [ ] `GET /api/v1/ai/recommendations`.
- [ ] Siapkan koleksi demo berlisensi terbuka, indexing dengan Gemini.
- [ ] Jalankan evaluasi 20 kueri, kalibrasi threshold.
- **Selesai jika:** target relevansi di `prd.md` Bagian 2.2 terukur dan hasilnya tercatat.

**Fase 5 — Peminjaman & Pembaca**
- [ ] API pinjam, perpanjang, kembalikan.
- [ ] Halaman Pinjaman.
- [ ] Signed URL + PdfReader dan EpubReader.
- [ ] Uji batas pinjam, jatuh tempo, dan akses tanpa pinjaman.
- [ ] Cek rekomendasi berubah setelah ada riwayat.
- **Selesai jika:** alur cari → pinjam → baca → kembalikan berjalan di mobile dan desktop.

**Fase 6 — Pengujian & Deployment**
- [ ] Uji database (Bagian 6) dan empat skenario penerimaan.
- [ ] Uji beban sesuai `techstack.md` Bagian 4.9.
- [ ] Review semua halaman terhadap `design.md`.
- [ ] Review semua fitur WAJIB di `prd.md` Bagian 5.
- [ ] Deploy production dengan `EMBEDDING_PROVIDER=gemini`.
- [ ] Lengkapi `README.md`.
- **Selesai jika:** seluruh alur 3 peran berjalan di production dan hasil uji terdokumentasi.

**Fase 7 (Opsional) — Jika Waktu Tersisa**
Urutan: (1) penanda halaman terakhir, (2) favorit, (3) unggah massal, (4) integrasi repositori eksternal. Denda dan pembayaran hanya setelah disetujui tim.

---

## 9. Environment & Tool Usage Rules

- Terminal hanya untuk instalasi, build, lint, test, dan migration. Matikan dev server jika tidak dipakai.
- Browser automation hanya untuk verifikasi tampilan dan alur aplikasi.
- Fokus baca file proyek; hindari `node_modules` dan hasil build kecuali untuk debugging.
- Jangan mengubah file di luar root proyek.
- Jangan menaruh key atau secret di kode, log, commit, atau `.env.example`.
- Langkah yang butuh akun pengguna (Supabase, Google Cloud, Vercel, AI Studio): minta pengguna melakukannya dan berikan instruksi yang jelas.
- **Jangan menjalankan ulang atau me-reset migration yang bisa menghapus data tanpa konfirmasi eksplisit.**
