# Evaluasi Relevansi Pencarian Semantik (20 Kueri Uji)

- **Tanggal Uji:** 2026-11-29T18:19:52.510Z
- **Model Embedding:** `gemini-embedding-2` (1536 dimensi)
- **Jumlah Koleksi Terindeks:** 8 buku
- **Threshold Terkalibrasi:** `0.50` (uji pemindaian dari `0.30` menunjukkan skor kecocokan teratas berada pada rentang `0.682–0.805`)

## Ringkasan Hasil

| Metrik | Hasil Terukur | Target MVP (`prd.md`) |
|---|---|---|
| Top-1 Akurasi | 20/20 (100%) | — |
| **Top-3 Relevansi** | **20/20 (100%)** | ≥ 80% |
| Top-5 Relevansi | 20/20 (100%) | — |
| Latensi Rata-rata | 578 ms | ≤ 2.000 ms |
| **Latensi P95** | **947 ms** | ≤ 2.000 ms |
| Rentang Skor Top-1 | 0.682 – 0.805 | — |

## Detail 20 Kueri Uji

| # | Kategori | Kueri | Buku Diharapkan | Peringkat | Skor Top-1 | Latensi |
|---|---|---|---|---|---|---|
| 1 | ID - Topik langsung | buku tentang algoritma dasar dan struktur data | Pengantar Algoritma dan Struktur Data Dasar | 1 | 0.805 | 947 ms |
| 2 | ID - Konsep bab | bagaimana cara kerja linked list, stack, dan antrean FIFO | Pengantar Algoritma dan Struktur Data Dasar | 1 | 0.723 | 768 ms |
| 3 | ID - Parafrase | mencari rute terpendek pada peta atau jaringan menggunakan Dijkstra | Desain dan Analisis Algoritma Graf | 1 | 0.683 | 671 ms |
| 4 | ID - Topik spesifik | penelusuran simpul graf dengan BFS dan DFS | Desain dan Analisis Algoritma Graf | 1 | 0.773 | 590 ms |
| 5 | ID - Sinonim/parafrase | cara merancang tabel database agar tidak ada data ganda dan normalisasi BCNF | Arsitektur Sistem Basis Data Relasional dan SQL | 1 | 0.720 | 551 ms |
| 6 | ID - Konsep bab | menjaga integritas transaksi ACID dan indeks B-Tree di SQL | Arsitektur Sistem Basis Data Relasional dan SQL | 1 | 0.717 | 518 ms |
| 7 | ID - Topik langsung | tahapan SDLC Waterfall dan strategi pengujian perangkat lunak | Rekayasa Perangkat Lunak dan Pengujian Sistem | 1 | 0.735 | 666 ms |
| 8 | ID - Konsep bab | pemisahan tanggung jawab modul dan validasi input pada arsitektur web | Rekayasa Perangkat Lunak dan Pengujian Sistem | 1 | 0.708 | 532 ms |
| 9 | ID - Parafrase | mengukur kemiripan makna kalimat memakai vektor cosine similarity | Pembelajaran Mesin dan Representasi Vektor | 1 | 0.775 | 530 ms |
| 10 | ID - Topik spesifik | pengenalan pola pada data dengan supervised learning | Pembelajaran Mesin dan Representasi Vektor | 1 | 0.685 | 532 ms |
| 11 | ID - Parafrase | aturan privasi data mahasiswa dan transparansi kecerdasan buatan di kampus | Etika Kecerdasan Buatan di Pendidikan Tinggi | 1 | 0.734 | 552 ms |
| 12 | ID - Konsep bab | mitigasi bias algoritma pada sistem perpustakaan akademik | Etika Kecerdasan Buatan di Pendidikan Tinggi | 1 | 0.734 | 481 ms |
| 13 | ID - Parafrase | melindungi aplikasi web dengan HTTPS, login SSO, dan hak akses RBAC | Keamanan Jaringan Komputer dan Aplikasi Web | 1 | 0.772 | 468 ms |
| 14 | ID - Konsep bab | pencegahan celah keamanan OWASP Top Ten dan signed URL berkas privat | Keamanan Jaringan Komputer dan Aplikasi Web | 1 | 0.706 | 503 ms |
| 15 | ID - Konsep bab | menghitung peluang bersyarat menggunakan teorema Bayes dan persentil P95 | Probabilitas dan Statistika untuk Sains Data | 1 | 0.736 | 535 ms |
| 16 | EN - Cross-lingual | binary search Big-O time complexity and merge sort | Pengantar Algoritma dan Struktur Data Dasar | 1 | 0.682 | 508 ms |
| 17 | EN - Cross-lingual | minimum spanning tree Kruskal Prim graph traversal | Desain dan Analisis Algoritma Graf | 1 | 0.732 | 604 ms |
| 18 | EN - Cross-lingual | relational database schema normalization and SQL indexing | Arsitektur Sistem Basis Data Relasional dan SQL | 1 | 0.753 | 584 ms |
| 19 | EN - Cross-lingual | machine learning text embeddings and semantic information retrieval | Pembelajaran Mesin dan Representasi Vektor | 1 | 0.760 | 538 ms |
| 20 | EN - Cross-lingual | web application security OpenID Connect and role based access control | Keamanan Jaringan Komputer dan Aplikasi Web | 1 | 0.744 | 478 ms |
