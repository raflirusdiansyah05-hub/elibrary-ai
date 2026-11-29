# prd.md — E-Library AI

> Product Requirements Document. Ini adalah dokumen pertama yang WAJIB dibaca oleh siapa pun (manusia atau AI agent) yang bekerja di proyek ini. Untuk detail teknis implementasi, lihat `techstack.md`. Untuk aturan visual, lihat `design.md`. Untuk aturan kerja AI coding agent, lihat `agent.md`.
>
> **Sumber:** proposal "Perancangan Sistem E-Library Berbasis Artificial Intelligence Menggunakan Metode SDLC Waterfall" (Kelompok 5, Universitas Gunadarma, 2026). Dokumen ini menurunkan proposal tersebut menjadi MVP yang berjalan. Semua perbedaan dengan proposal dicatat di Bagian 9.

---

## 1. Problem Statement

Perpustakaan digital generasi awal umumnya mencari buku dengan pencocokan kata kunci eksak (judul atau nama penulis). Jika mahasiswa tidak ingat judul secara persis, atau hanya tahu topik yang dibutuhkan (mis. "buku tentang algoritma dasar"), hasil yang relevan sering tidak muncul. Waktu habis untuk mencoba-coba kata kunci.

Masalah lanjutannya:
- Koleksi e-book jarang dimanfaatkan karena tidak ada rekomendasi yang sesuai minat pengguna.
- Pengguna harus membuat dan mengingat akun terpisah untuk perpustakaan.

**E-Library AI** adalah perpustakaan digital yang memahami makna kalimat pencarian (semantic search), merekomendasikan buku berdasarkan riwayat pinjaman, dan memakai login terpusat (SSO), sehingga anggota bisa menemukan, meminjam, dan membaca e-book dalam satu alur.

---

## 2. Goals

### 2.1 Tujuan Utama
1. Anggota menemukan literatur relevan lewat bahasa sehari-hari, tanpa harus tahu judul persisnya.
2. Anggota mendapat rekomendasi buku berdasarkan riwayat pinjamannya.
3. Akses masuk cukup satu klik lewat SSO, tanpa password baru.
4. Pustakawan mengelola koleksi digital, dan buku yang diunggah otomatis bisa dicari secara semantik.
5. Administrator mengatur hak akses pengguna (Role-Based Access Control).

### 2.2 Metrik / KPI Keberhasilan

| Metrik | Target MVP | Cara ukur |
|---|---|---|
| Waktu respons pencarian semantik | ≤ 2 detik (kondisi normal) | Dicatat di server per request, diambil P95 |
| Relevansi pencarian | Buku yang benar masuk top-3 pada ≥ 80% kueri uji (Asumsi) | Set 20 kueri uji berbahasa Indonesia dan Inggris dengan jawaban yang ditentukan manual |
| Uji beban pencarian | 50 request bersamaan, error 0%, tanpa timeout, respons < 2 detik | Lihat `techstack.md` Bagian 4.9 |
| Pembatasan akses | 100% request di luar hak akses ditolak (HTTP 401/403) | Uji otorisasi per endpoint |
| Alur inti | Login → cari → pinjam → baca berjalan tanpa error | Uji end-to-end |

> Catatan: target berlabel (Asumsi) belum ada di proposal dan perlu disepakati tim.

---

## 3. Target Users

### Persona 1 — Anggota (Mahasiswa / Civitas Akademika)
- **Kebutuhan:** menemukan buku dari topik atau pertanyaan, meminjam sendiri, membaca langsung di browser.
- **Konteks penggunaan:** banyak lewat smartphone, juga laptop saat mengerjakan tugas.

### Persona 2 — Pustakawan
- **Kebutuhan:** mengunggah e-book, mengisi metadata, memastikan buku sudah bisa dicari, menghapus koleksi yang tidak dipakai.
- **Konteks penggunaan:** desktop, bekerja dengan daftar dan formulir.

### Persona 3 — Administrator
- **Kebutuhan:** mengatur peran pengguna (anggota, pustakawan, administrator).
- **Konteks penggunaan:** desktop, sesekali.

---

## 4. User Stories

### Anggota
- Sebagai **Anggota**, saya ingin **masuk dengan akun Google/kampus**, agar **tidak perlu membuat password baru**.
- Sebagai **Anggota**, saya ingin **mencari buku dengan kalimat biasa**, agar **tetap menemukan buku meski tidak tahu judulnya**.
- Sebagai **Anggota**, saya ingin **melihat rekomendasi sesuai riwayat pinjaman**, agar **saya menemukan bacaan lanjutan**.
- Sebagai **Anggota**, saya ingin **meminjam dan memperpanjang e-book sendiri**, agar **tidak perlu menunggu petugas**.
- Sebagai **Anggota**, saya ingin **membaca buku pinjaman di aplikasi**, agar **tidak perlu memasang aplikasi lain**.

### Pustakawan
- Sebagai **Pustakawan**, saya ingin **mengunggah PDF/EPUB beserta metadata**, agar **koleksi bertambah dan bisa ditemukan**.
- Sebagai **Pustakawan**, saya ingin **melihat status pemrosesan AI tiap buku dan mengulang yang gagal**, agar **tidak ada buku yang diam-diam tidak bisa dicari**.
- Sebagai **Pustakawan**, saya ingin **mengubah atau menghapus data katalog**, agar **koleksi tetap akurat**.

### Administrator
- Sebagai **Administrator**, saya ingin **mengubah peran pengguna**, agar **hanya orang yang berwenang bisa mengelola koleksi dan akses**.

---

## 5. Functional Requirements

Prioritas: **WAJIB** (harus ada di MVP) atau **NICE-TO-HAVE** (jika waktu tersisa). Kolom REQ merujuk ke proposal.

### 5.1 Fitur Anggota
| Fitur | Prioritas | REQ |
|---|---|---|
| Login/logout lewat SSO Google (OpenID Connect) | WAJIB | F-01 |
| Katalog buku: daftar, filter kategori, cari judul/penulis | WAJIB | F-02 |
| Halaman detail buku | WAJIB | F-02 |
| Pencarian semantik dengan kueri bahasa alami | WAJIB | F-03 |
| Daftar rekomendasi dari riwayat pinjaman (jika belum ada riwayat: tampilkan koleksi terbaru dengan label jujur) | WAJIB | F-04 |
| Pinjam e-book (maks. 3 aktif, durasi 7 hari) (Asumsi) | WAJIB | F-05 |
| Perpanjang pinjaman (1 kali, +7 hari) (Asumsi) | WAJIB | F-05 |
| Kembalikan lebih awal | WAJIB | F-05 |
| Baca PDF/EPUB di browser selama pinjaman aktif | WAJIB | F-05 |
| Daftar pinjaman aktif dan riwayat | WAJIB | F-05 |
| Profil (nama, email, peran) | WAJIB | F-01 |
| Penanda halaman terakhir dibaca | NICE-TO-HAVE | — |
| Daftar buku favorit | NICE-TO-HAVE | — |

### 5.2 Fitur Pustakawan
| Fitur | Prioritas | REQ |
|---|---|---|
| Unggah PDF/EPUB + metadata (ISBN, judul, penulis, kategori, sinopsis) | WAJIB | F-02 |
| Pembuatan embedding otomatis setelah unggah | WAJIB | F-02, F-03 |
| Status pemrosesan AI per buku + tombol proses ulang | WAJIB | F-02 |
| Ubah metadata dan hapus buku (ditolak jika masih ada pinjaman aktif) | WAJIB | F-02 |
| Kelola kategori | WAJIB | F-02 |
| Unggah banyak buku sekaligus | NICE-TO-HAVE | — |

### 5.3 Fitur Administrator
| Fitur | Prioritas | REQ |
|---|---|---|
| Daftar pengguna + cari berdasarkan nama/email | WAJIB | F-06 |
| Ubah peran pengguna (tidak bisa mengubah peran diri sendiri) | WAJIB | F-06 |
| Pencarian semantik (sesuai hak akses di proposal) | WAJIB | F-03 |

### 5.4 Fitur Lintas-Sistem
| Fitur | Prioritas |
|---|---|
| RBAC di tiga lapis: halaman, API, dan Row-Level Security database | WAJIB |
| Validasi format (PDF/EPUB) dan ukuran file (maks. 20 MB di MVP) | WAJIB |
| Penyimpanan file privat, akses baca lewat tautan sementara | WAJIB |
| Fallback ke pencarian kata kunci jika layanan AI gagal, dengan pemberitahuan ke pengguna | WAJIB |
| Halaman Kebijakan Privasi dan Syarat Ketentuan | WAJIB |
| Pembatasan domain email SSO (bisa diaktifkan) | WAJIB |
| Denda dan payment gateway | NICE-TO-HAVE |
| Integrasi repositori eksternal (Perpusnas, portal jurnal) | NICE-TO-HAVE |

---

## 6. Non-Functional Requirements

| Kategori | Requirement | REQ |
|---|---|---|
| **Performa** | Pencarian semantik ≤ 2 detik pada kondisi normal, termasuk waktu panggilan API embedding. Halaman utama < 3 detik di 4G. | NF-01 |
| **Keamanan** | Seluruh lalu lintas lewat HTTPS. Aplikasi tidak menyimpan password sama sekali (autentikasi didelegasikan ke Google lewat Supabase Auth). RLS aktif di semua tabel. Secret key dan API key hanya di server. | NF-02 |
| **Storage** | MVP memakai paket gratis dengan koleksi demo 50–100 buku. Target produksi proposal (250–500 GB, 10.000–15.000 berkas) butuh paket berbayar atau object storage S3/MinIO. | NF-03 |
| **Usability** | Responsif dari lebar 360px sampai desktop. Target sentuh minimal 44px. Status tidak boleh hanya dibedakan dengan warna. | NF-04 |
| **Skalabilitas** | Arsitektur serverless (Vercel + Supabase). MVP ditargetkan untuk skala satu program studi/fakultas. | — |
| **Privasi** | Kueri pencarian dan teks buku dikirim ke Gemini API. Pada paket gratis, konten dipakai Google untuk meningkatkan produknya, sehingga hanya boleh dipakai buku berlisensi terbuka atau milik sendiri, dan hal ini wajib disebut di Kebijakan Privasi. | — |
| **Legal** | Koleksi demo hanya berisi buku yang boleh didistribusikan (lisensi terbuka, domain publik, atau berizin). | — |

---

## 7. Scope

### 7.1 Dalam Cakupan (MVP)
- Seluruh fitur **WAJIB** di Bagian 5.
- 3 peran: Anggota, Pustakawan, Administrator.
- Embedding lewat **Gemini API** (tanpa melatih model sendiri), dengan **Mock Provider** untuk development lokal.
- Aplikasi web responsif yang di-deploy.

### 7.2 Di Luar Cakupan
- Aplikasi mobile native.
- Integrasi server SSO resmi kampus (MVP memakai Google sebagai penyedia OpenID Connect).
- DRM atau pencegahan unduh/salin file. Tautan sementara membatasi akses, tetapi bukan DRM.
- Fine-tuning atau pelatihan model.
- OCR untuk PDF hasil pindai (buku seperti ini hanya dicari lewat metadata).
- Denda, pembayaran, buku fisik, chat/chatbot.
- Seluruh fitur **NICE-TO-HAVE**, kecuali ada waktu tersisa.

---

## 8. Alur Sistem (High-Level)

```
1. Pustakawan mengunggah e-book dan metadata
2. Sistem mengekstrak teks, memotongnya, dan membuat embedding lewat AI
3. Anggota masuk lewat SSO
4. Anggota mengetik kebutuhan dengan kalimat biasa
5. Sistem mencocokkan makna kueri dengan koleksi (cosine similarity) dan mengurutkan hasil
6. Anggota membuka detail buku, meminjam, lalu membaca di browser
7. Pinjaman berakhir saat jatuh tempo atau dikembalikan
8. Riwayat pinjaman menjadi dasar rekomendasi berikutnya
```

Prinsip: hasil AI adalah **bantuan penemuan**, bukan penentu akses. Katalog lengkap selalu bisa dijelajahi tanpa AI.

---

## 9. Penyesuaian dari Proposal

| Di proposal | Di MVP | Alasan |
|---|---|---|
| Hanya analisis dan perancangan | MVP yang berjalan | Keputusan tim |
| Micro-services: Next.js, NestJS/Express, FastAPI | Satu aplikasi Next.js (frontend + API) | Lebih cepat dibangun, satu bahasa |
| PyTorch, Transformers | Gemini API | Tidak perlu membuat atau menjalankan model sendiri |
| PostgreSQL 15 + pgvector | Supabase (PostgreSQL + pgvector) | Database, auth, dan storage dalam satu layanan |
| MinIO / AWS S3 250–500 GB | Supabase Storage (paket gratis) | Cukup untuk demo; target produksi tetap dicatat |
| SSO instansi | SSO Google (OpenID Connect) | Belum ada akses server SSO kampus |
| Enkripsi password bcrypt | Tidak ada password di aplikasi | Login hanya lewat SSO |
| `POST /api/v1/auth/sso/callback` | `GET` pada path yang sama | Alur OAuth redirect memakai GET |
| Perpanjangan tanpa endpoint | `PATCH /api/v1/borrowings/[id]` | Melengkapi REQ-F-05 |

> Saat proposal direvisi, sesuaikan Bab III dengan tabel ini agar dokumen dan aplikasi tidak bertentangan di depan juri.

---

## 10. Kriteria Penerimaan (dari Testing Plan Proposal)

| Jenis | Skenario | Input | Lulus jika |
|---|---|---|---|
| Black-box | Autentikasi SSO | Klik "Masuk dengan Google" | Sesi terbentuk (token JWT valid), diarahkan sesuai peran |
| Black-box / AI | Pencarian semantik | "Buku tentang algoritma dasar" | Buku Struktur Data / Algoritma muncul di top-3 |
| Keamanan | Otorisasi RBAC | Anggota memanggil `/api/v1/catalog/upload` | Ditolak dengan HTTP 403 |
| Kinerja | Uji beban pencarian | 50 request bersamaan | Respons < 2 detik, error 0%, tanpa timeout |
