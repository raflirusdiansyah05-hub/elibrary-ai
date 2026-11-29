# TASKS.md — E-Library AI

> Pelacakan progres mengikuti metode **Waterfall** (`agent.md` Bagian 8).
> Centang `[x]` HANYA setelah item **selesai DAN diuji berjalan**. Jangan mengerjakan fase berikutnya sebelum fase saat ini selesai dan terverifikasi.

---

## Fase 0 — Setup Proyek
- [x] Inisialisasi Next.js (App Router, TypeScript, Tailwind v4) sesuai `techstack.md` Bagian 2.2.
- [x] Install dependency Bagian 2.1.
- [x] Buat `.env.example` sesuai `techstack.md` Bagian 2.5; pastikan `.env.local` ada di `.gitignore`.
- [x] Buat project Supabase, jalankan migration 0001–0009, jalankan seed.
- [x] Generate `types/database.ts`.
- [ ] Push ke GitHub, hubungkan Vercel, deploy awal. *(Push ke GitHub `main` selesai; tinggal hubungkan ke Vercel untuk deploy awal)*
- **Selesai jika:** aplikasi ter-deploy tanpa error dan terhubung ke Supabase.

---

## Fase 1 — Design System & Halaman Publik
- [x] Token warna dan font di `globals.css`.
- [x] Logo resmi E-Library AI via `logo-design` skill di `public/images/logo.png` (tinggi 32px di Navbar).
- [x] Komponen dasar shadcn/ui: Button, Input, Card, Badge, Dialog, Dropdown, Table, Toast, Skeleton.
- [x] Landing, Login, Kebijakan Privasi, Syarat Ketentuan.
- [x] Uji 360px, 768px, dan 1280px.
- **Selesai jika:** halaman publik bisa dinavigasi dan sesuai `design.md`.

---

## Fase 2 — SSO & RBAC
- [x] `lib/supabase/` (client, server, admin, proxy).
- [x] Konfigurasi Google OAuth; matikan provider Email.
- [x] Callback SSO, logout, `proxy.ts`, `requireRole`.
- [x] Layout navigasi per peran, halaman Profil.
- [x] Halaman dan API Pengguna (ubah peran).
- [x] Uji pembatasan domain dan matriks akses `techstack.md` Bagian 4.2.
- **Selesai jika:** ketiga peran bisa masuk dan hanya mengakses halaman miliknya.

---

## Fase 3 — Katalog & Indexing AI
- [x] CRUD kategori.
- [x] FileUploader + `POST /api/v1/catalog/upload`.
- [x] Ekstraksi PDF/EPUB dan chunking + unit test.
- [x] `lib/ai/` (Mock dan Gemini).
- [x] Endpoint indexing, status, proses ulang.
- [x] Ubah dan hapus buku.
- [x] Halaman Katalog dan Detail Buku.
- **Selesai jika:** buku yang diunggah tampil di katalog dan berstatus "Siap dicari" atau "Hanya metadata".

---

## Fase 4 — Pencarian Semantik & Rekomendasi
- [x] `POST /api/v1/ai/semantic-search` + fallback kata kunci.
- [x] Halaman Pencarian dan Beranda.
- [x] `GET /api/v1/ai/recommendations`.
- [ ] Siapkan koleksi demo berlisensi terbuka, indexing dengan Gemini. *(Menunggu unggah koleksi demo & `GEMINI_API_KEY`)*
- [ ] Jalankan evaluasi 20 kueri, kalibrasi threshold. *(Menunggu koleksi demo terindeks)*
- **Selesai jika:** target relevansi di `prd.md` Bagian 2.2 terukur dan hasilnya tercatat.

---

## Fase 5 — Peminjaman & Pembaca
- [x] API pinjam, perpanjang, kembalikan.
- [x] Halaman Pinjaman.
- [x] Signed URL + PdfReader dan EpubReader.
- [x] Uji batas pinjam, jatuh tempo, dan akses tanpa pinjaman.
- [ ] Cek rekomendasi berubah setelah ada riwayat. *(Akan diverifikasi end-to-end pada Fase 6 setelah koleksi buku diunggah)*
- **Selesai jika:** alur cari → pinjam → baca → kembalikan berjalan di mobile dan desktop.

---

## Fase 6 — Pengujian & Deployment
- [ ] Uji database (`agent.md` Bagian 6) dan empat skenario penerimaan (`prd.md` Bagian 10).
- [ ] Uji beban sesuai `techstack.md` Bagian 4.9.
- [ ] Review semua halaman terhadap `design.md`.
- [ ] Review semua fitur WAJIB di `prd.md` Bagian 5.
- [ ] Deploy production dengan `EMBEDDING_PROVIDER=gemini`.
- [ ] Lengkapi `README.md`.
- **Selesai jika:** seluruh alur 3 peran berjalan di production dan hasil uji terdokumentasi.

---

## Fase 7 (Opsional) — Jika Waktu Tersisa
- [ ] Penanda halaman terakhir dibaca.
- [ ] Daftar buku favorit.
- [ ] Unggah banyak buku sekaligus.
- [ ] Integrasi repositori eksternal (Perpusnas, portal jurnal).
- *(Denda dan payment gateway hanya setelah disetujui tim.)*
