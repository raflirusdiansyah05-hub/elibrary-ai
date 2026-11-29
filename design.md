# design.md — E-Library AI

> Baca `prd.md` terlebih dahulu. File ini adalah aturan visual WAJIB. AI coding agent tidak boleh berimprovisasi di luar spesifikasi ini. Untuk aturan kepatuhan agent, lihat `agent.md` Bagian 5.

---

## 1. Design Vision

E-Library AI adalah alat belajar. Tampilannya harus terasa **akademis dan tepercaya**, **tenang** agar nyaman dipakai lama, dan **langsung ke tujuan**: menemukan buku.

- **Pencarian adalah pusat produk.** Kolom pencarian paling menonjol di halaman Anggota.
- **AI yang jujur.** Tampilkan mengapa sesuatu muncul (skor kemiripan, dasar rekomendasi) tanpa istilah berlebihan atau efek "ajaib".
- **Buku sebagai konten utama.** Antarmuka tidak bersaing dengan judul dan sinopsis.

---

## 2. Design Principles

1. **Satu aksi utama per layar** — Detail Buku: "Pinjam" atau "Baca". Unggah: "Simpan Buku".
2. **Status selalu terlihat** — sedang mencari, sedang diproses, gagal, jatuh tempo.
3. **Hierarki tegas** — judul > penulis > kategori dan metadata lain.
4. **Aksesibel sejak awal** — kontras minimal 4.5:1, target sentuh 44px, fokus keyboard terlihat, label teks pada setiap status.
5. **Densitas sesuai peran** — Anggota lapang; Pustakawan dan Administrator boleh lebih padat (tabel).
6. **Mode gagal didesain** — setiap daftar punya tampilan loading, kosong, dan error.

---

## 3. Color System

### 3.1 Warna Dasar

| Token | Hex | Penggunaan |
|---|---|---|
| `--color-primary` | `#1E4FA3` | Biru utama: tombol primary, tautan, nav aktif |
| `--color-primary-hover` | `#173D80` | Hover/active tombol primary |
| `--color-primary-soft` | `#EEF3FB` | Background item aktif, sorotan lembut |
| `--color-base` | `#FFFFFF` | Background card dan input |
| `--color-surface` | `#F7F8FA` | Background halaman |
| `--color-text-primary` | `#172033` | Teks utama |
| `--color-text-secondary` | `#4B5563` | Teks sekunder |
| `--color-border` | `#D9DEE7` | Border dekoratif: card, pemisah, tabel |
| `--color-border-input` | `#7B8494` | Border input (kontras ≥ 3:1) |

> **Aturan mutlak — hanya Light Theme.** Tidak ada dark mode atau theme switcher di halaman mana pun, termasuk halaman baca.

### 3.2 Warna Status (pasangan teks dan background)

| Nada | Teks | Background | Dipakai untuk |
|---|---|---|---|
| `success` | `#1B5E20` | `#E8F5E9` | Pinjaman aktif, buku siap dicari |
| `warning` | `#7A4A00` | `#FFF4DC` | Jatuh tempo ≤ 2 hari, indeks terbatas, mode pencarian cadangan |
| `danger` | `#B3261E` | `#FDECEA` | Gagal proses, error, aksi hapus |
| `info` | `#1E4FA3` | `#EEF3FB` | Sedang diproses |
| `neutral` | `#4B5563` | `#F1F3F5` | Dikembalikan, berakhir, belum diproses |

### 3.3 Pemetaan Status

| Data | Nilai | Label | Nada |
|---|---|---|---|
| Pinjaman | aktif | "Dipinjam" | success |
| Pinjaman | aktif, sisa ≤ 2 hari | "Jatuh tempo X hari lagi" | warning |
| Pinjaman | aktif, sisa < 1 hari | "Berakhir hari ini" | warning |
| Pinjaman | `dikembalikan` | "Dikembalikan" | neutral |
| Pinjaman | `kedaluwarsa` / lewat jatuh tempo | "Berakhir" | neutral |
| Indeks buku | `belum` | "Belum diproses" | neutral |
| Indeks buku | `diproses` | "Sedang diproses" | info |
| Indeks buku | `siap` | "Siap dicari" | success |
| Indeks buku | `terbatas` | "Hanya metadata" | warning |
| Indeks buku | `gagal` | "Gagal diproses" | danger |

---

## 4. Typography

- **Font:** Plus Jakarta Sans (via `next/font/google`), fallback `system-ui, sans-serif`.

| Kelas | Ukuran | Penggunaan |
|---|---|---|
| `text-xs` | 12px | Caption, skor kemiripan |
| `text-sm` | 14px | Metadata, deskripsi field |
| `text-base` | 16px | Body, input |
| `text-lg` | 18px | Judul buku di daftar |
| `text-xl` | 20px | Heading section |
| `text-2xl` | 24px | Heading halaman |
| `text-3xl` | 30px | Headline landing |

- Heading `font-bold`, label penting `font-medium`, body `font-normal`.
- Sinopsis memakai `leading-relaxed` dengan lebar maksimal `65ch`.
- Judul buku panjang dipotong maksimal 2 baris di daftar, tampil penuh di detail.

---

## 5. Layout & Landing Page

### 5.1 Grid & Spacing
- Container maksimal `1200px`, padding horizontal `16px` (mobile) sampai `32px` (desktop).
- Hanya skala spacing Tailwind (kelipatan 4px).
- Grid buku: 1 kolom (mobile, kartu horizontal), 2 kolom (`md`), 4 kolom (`lg`).

### 5.2 Landing Page (`/`)
Urutan section, tidak boleh ditambah:
1. **Navbar** — logo teks "E-Library AI" kiri, tombol "Masuk" kanan.
2. **Hero** — headline (apa), 1–2 kalimat (untuk siapa dan manfaat), satu CTA "Masuk dengan Google", dan contoh kueri statis yang jelas berupa contoh (bukan kolom pencarian palsu).
3. **Cara Kerja** — 3 langkah: Cari dengan kalimat biasa → Pinjam → Baca.
4. **Footer** — tautan Kebijakan Privasi, Syarat Ketentuan, nama tim.

Jika tim menyediakan logo, simpan di `public/images/logo.png` (tinggi 32px) dan ganti logo teks.

---

## 6. Core UI Components

| Komponen | Spesifikasi |
|---|---|
| **Button (Primary)** | Background `--color-primary`, teks putih, `rounded-lg`, padding `10px 20px`, min-height 44px |
| **Button (Outline)** | Border dan teks `--color-primary`, hover background `--color-primary-soft` |
| **Button (Danger)** | Teks dan border nada danger, selalu lewat Dialog konfirmasi |
| **Input** | Border `--color-border-input`, `rounded-lg`, focus ring 2px `--color-primary` |
| **Card** | Background putih, border `--color-border`, `rounded-xl`, tanpa bayangan tebal |
| **SearchBar** | Input besar (min-height 52px), ikon `Search`, tombol "Cari", placeholder berupa contoh kalimat; submit dengan Enter |
| **ExampleQueryChips** | 3 contoh kueri yang bisa diklik dan benar-benar menjalankan pencarian |
| **BookCover** | Sampul tipografis: blok `--color-primary-soft` rasio 2:3 berisi judul dan penulis. Tidak memakai gambar sampul buatan atau stok |
| **BookCard** | BookCover, judul, penulis, kategori. Seluruh kartu bisa diklik |
| **SearchResultCard** | BookCard + nomor peringkat + teks `text-xs` "Kemiripan 0,72" dengan tooltip "Seberapa dekat makna buku dengan kueri Anda" |
| **LoanBadge** | Pill, mengikuti Bagian 3.3 |
| **IndexStatusBadge** | Pill + ikon `lucide-react`, mengikuti Bagian 3.3 |
| **FileUploader** | Area drag-drop + tombol pilih file, tampilkan nama, ukuran, progress, dan aturan "PDF/EPUB, maks. 20 MB" |
| **FallbackBanner** | Nada warning: "Pencarian AI sedang tidak tersedia. Menampilkan hasil berdasarkan judul dan penulis." |
| **BottomNav** | Anggota, mobile: Beranda, Cari, Katalog, Pinjaman |
| **Sidebar** | Pustakawan dan Administrator di desktop; item aktif `--color-primary-soft` |
| **EmptyState** | Ikon netral, judul, satu kalimat, satu CTA |
| **ConfirmDialog** | Menyebut objek yang terdampak, mis. judul buku yang akan dihapus |

Ikon fungsional WAJIB dari **lucide-react**, bukan emoji.

### 6.1 Teks Antarmuka
- Bahasa Indonesia, sapaan "Anda", kalimat pendek.
- Pesan error menyebut apa yang terjadi dan langkah berikutnya. Contoh: "Batas 3 pinjaman tercapai. Kembalikan satu buku untuk meminjam lagi."
- Jangan menampilkan istilah "embedding" atau "vector" ke Anggota. Untuk Pustakawan gunakan "pemrosesan AI".

---

## 7. Animations

- 150–250ms, `ease-in-out`.
- Diizinkan: hover/active tombol, skeleton loading, toast slide-in, buka-tutup dialog dan menu.
- Dilarang: parallax, efek mengetik palsu untuk AI, partikel, carousel otomatis, animasi dekoratif.
- Hormati `prefers-reduced-motion`.

---

## 8. Responsiveness

### 8.1 Prinsip
Mobile-first: style dasar untuk mobile, `md:` (≥768px) dan `lg:` (≥1024px) untuk penyesuaian. Satu komponen untuk semua ukuran. Uji di **360px**, **768px**, dan **1280px**.

### 8.2 Navigasi per Peran
- **Anggota:** BottomNav di mobile, navbar atas di desktop.
- **Pustakawan dan Administrator:** sidebar di desktop, menu hamburger di mobile.

### 8.3 Spesifikasi Halaman

**Publik**

| Halaman | Route | Catatan |
|---|---|---|
| Landing | `/` | Bagian 5.2 |
| Login | `/login` | Kartu tunggal di tengah, satu tombol "Masuk dengan Google"; tampilkan pesan error domain ditolak |
| Privasi & Ketentuan | `/privacy-policy`, `/terms` | Satu kolom, lebar `65ch` |

**Anggota** (beberapa halaman dipakai bersama peran lain, lihat `techstack.md` Bagian 4.2)

| Halaman | Route | Mobile | Desktop |
|---|---|---|---|
| Beranda | `/beranda` | SearchBar, pinjaman aktif, rekomendasi (vertikal) | SearchBar lebar, rekomendasi grid 4 |
| Pencarian | `/cari` | SearchBar sticky, hasil list; skeleton saat mencari | Hasil list 1 kolom lebar agar peringkat jelas |
| Katalog | `/katalog` | Filter kategori chip horizontal, pagination | Filter sidebar + grid |
| Detail Buku | `/buku/[id]` | Stack vertikal, tombol aksi sticky bawah | 2 kolom: sampul dan aksi kiri, metadata dan sinopsis kanan |
| Pinjaman | `/pinjaman` | Tab "Aktif" dan "Riwayat", kartu | Tabel |
| Baca | `/baca/[id]` | Layar penuh, kontrol halaman besar, tombol kembali | Konten tengah, navigasi halaman dan zoom |
| Profil | `/profil` | Nama, email, peran, tombol Keluar | Sama, lebar terbatas |

**Judul bagian rekomendasi** harus jujur: "Berdasarkan riwayat pinjaman Anda" jika ada riwayat, atau "Koleksi terbaru" jika belum ada.

**Pustakawan**

| Halaman | Route | Mobile | Desktop |
|---|---|---|---|
| Koleksi | `/pustakawan/koleksi` | List kartu + IndexStatusBadge | Tabel: judul, penulis, kategori, format, status, aksi |
| Tambah Buku | `/pustakawan/koleksi/baru` | Satu kolom | 2 kolom: FileUploader kiri, metadata kanan |
| Ubah Buku | `/pustakawan/koleksi/[id]` | Satu kolom, tombol "Proses ulang" dan "Hapus" terpisah jelas | 2 kolom |
| Kategori | `/pustakawan/kategori` | List + form tambah | Tabel + form tambah |

**Administrator**

| Halaman | Route | Mobile | Desktop |
|---|---|---|---|
| Pengguna | `/admin/pengguna` | List kartu + dropdown peran | Tabel + pencarian; ubah peran lewat dropdown + ConfirmDialog |

---

## 9. Anti-Slop / Design Anti-Patterns Rules

DILARANG:

1. Gradient blob, gradasi ungu-biru "khas AI", ikon kilau/bintang untuk menandai AI, ilustrasi robot atau stok generik, lorem ipsum.
2. Glassmorphism atau blur yang menurunkan keterbacaan.
3. Carousel atau slider otomatis.
4. Warna sebagai satu-satunya penanda status.
5. Card di dalam card tanpa keperluan.
6. Aksi kritikal (Pinjam, Kembalikan, Hapus, Ubah Peran) berupa ikon tanpa label.
7. Dark pattern apa pun.
8. Modal atau popup yang muncul tanpa aksi pengguna.
9. Elemen palsu: kolom pencarian yang tidak berfungsi, statistik karangan, testimoni, rating buku yang tidak punya data.
10. Spacing atau ukuran font di luar Bagian 4 dan 5.1.
11. Dark theme.
12. Persentase "akurasi AI" atau klaim kecocokan yang tidak dihitung sistem.
