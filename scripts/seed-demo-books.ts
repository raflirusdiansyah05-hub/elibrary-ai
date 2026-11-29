import { randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"
import { GoogleGenAI } from "@google/genai"
import { createClient } from "@supabase/supabase-js"
import { extractText } from "unpdf"
import type { Database } from "../types/database"

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local")
  const raw = readFileSync(envPath, "utf8")
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eqIdx = trimmed.indexOf("=")
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    let val = trimmed.slice(eqIdx + 1).trim()
    if (val.includes("#")) val = val.split("#")[0].trim()
    if (!process.env[key]) process.env[key] = val
  }
}

/**
 * Membuat dokumen PDF 1.4 valid berisi beberapa halaman teks ASCII yang dapat diekstrak oleh unpdf
 * dan dirender oleh react-pdf.
 */
function buildSimplePdf(title: string, author: string, paragraphs: string[]): Buffer {
  const pages: string[][] = []
  const linesPerPage = 32
  const allLines: string[] = [title, `Oleh: ${author}`, ""]

  for (const para of paragraphs) {
    const words = para.split(/\s+/)
    let line = ""
    for (const w of words) {
      if ((line + " " + w).trim().length > 78) {
        allLines.push(line.trim())
        line = w
      } else {
        line = (line + " " + w).trim()
      }
    }
    if (line.trim()) allLines.push(line.trim())
    allLines.push("")
  }

  for (let i = 0; i < allLines.length; i += linesPerPage) {
    pages.push(allLines.slice(i, i + linesPerPage))
  }

  const objects: string[] = []
  const addObj = (body: string) => {
    objects.push(body)
    return objects.length
  }

  const fontId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
  const pageIds: number[] = []
  const pagesObjPlaceholderIdx = addObj("PLACEHOLDER")

  for (const pageLines of pages) {
    const streamLines = ["BT", "/F1 11 Tf", "50 760 Td", "16 TL"]
    for (const ln of pageLines) {
      const escaped = ln
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)")
      streamLines.push(`(${escaped}) Tj T*`)
    }
    streamLines.push("ET")
    const stream = streamLines.join("\n")
    const contentId = addObj(
      `<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream`
    )
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjPlaceholderIdx} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`
    )
    pageIds.push(pageId)
  }

  objects[pagesObjPlaceholderIdx - 1] = `<< /Type /Pages /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] /Count ${pageIds.length} >>`

  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesObjPlaceholderIdx} 0 R >>`)

  let pdf = "%PDF-1.4\n"
  const offsets: number[] = [0]
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, "utf8"))
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8")
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`

  return Buffer.from(pdf, "utf8")
}

interface DemoBookSpec {
  isbn: string
  title: string
  author: string
  categoryName: string
  synopsis: string
  paragraphs: string[]
}

const DEMO_BOOKS: DemoBookSpec[] = [
  {
    isbn: "978-602-0001-01-1",
    title: "Pengantar Algoritma dan Struktur Data Dasar",
    author: "Dr. Rinaldi Wijaya",
    categoryName: "Algoritma & Struktur Data",
    synopsis:
      "Buku ajar terbuka mengenai struktur data linear seperti array, linked list, stack, queue, serta algoritma pencarian biner, pengurutan merge sort dan quick sort beserta analisis kompleksitas waktu Big-O.",
    paragraphs: [
      "Bab 1: Pengantar Kompleksitas Algoritma. Algoritma adalah urutan langkah logis dan terstruktur untuk menyelesaikan suatu permasalahan komputasi secara efektif. Dalam menganalisis efisiensi algoritma, kita menggunakan notasi asimtotik Big-O untuk mengukur pertumbuhan waktu eksekusi dan penggunaan memori seiring bertambahnya ukuran masukan n.",
      "Bab 2: Struktur Data Linear (Array dan Linked List). Array menyimpan elemen pada lokasi memori yang bersebelahan sehingga akses indeks membutuhkan waktu konstan O(1). Sebaliknya, Linked List menyimpan simpul yang saling terhubung melalui pointer sehingga penyisipan dan penghapusan di awal daftar berjalan dalam waktu konstan tanpa perlu menggeser elemen.",
      "Bab 3: Stack dan Queue. Stack menerapkan prinsip Last-In First-Out (LIFO) yang berguna untuk pemanggilan fungsi rekursif dan evaluasi ekspresi matematika. Queue menerapkan prinsip First-In First-Out (FIFO) yang mendasari antrean proses sistem operasi dan algoritma penelusuran Breadth-First Search.",
      "Bab 4: Pencarian dan Pengurutan. Pencarian biner (binary search) membagi ruang pencarian menjadi dua bagian pada larik terurut sehingga mencapai kompleksitas O(log n). Untuk pengurutan data berskala besar, Merge Sort dan Quick Sort menggunakan pendekatan divide and conquer dengan kompleksitas rata-rata O(n log n).",
    ],
  },
  {
    isbn: "978-602-0001-02-8",
    title: "Desain dan Analisis Algoritma Graf",
    author: "Prof. Hendra Kusuma",
    categoryName: "Algoritma & Struktur Data",
    synopsis:
      "Pembahasan mendalam mengenai representasi graf, penelusuran DFS dan BFS, lintasan terpendek Dijkstra, serta pohon merentang minimum Kruskal dan Prim untuk pemodelan jaringan.",
    paragraphs: [
      "Bab 1: Representasi Graf. Sebuah graf G terdiri dari himpunan simpul (vertex) dan sisi (edge). Graf dapat direpresentasikan menggunakan matriks ketetanggaan (adjacency matrix) yang cocok untuk graf padat, atau senarai ketetanggaan (adjacency list) yang hemat memori untuk graf jarang.",
      "Bab 2: Penelusuran Graf BFS dan DFS. Breadth-First Search (BFS) menelusuri graf lapis demi lapis menggunakan antrean dan menjamin ditemukannya lintasan terpendek pada graf tak berbobot. Depth-First Search (DFS) menelusuri cabang sedalam mungkin menggunakan rekursi atau stack untuk mendeteksi siklus dan mengurutkan topologi.",
      "Bab 3: Lintasan Terpendek dan Pohon Merentang Minimum. Algoritma Dijkstra menghitung jarak terpendek dari satu simpul sumber ke seluruh simpul lain pada graf berbobot non-negatif menggunakan priority queue. Algoritma Kruskal dan Prim membangun Minimum Spanning Tree untuk menghubungkan seluruh simpul dengan total bobot sisi seminimal mungkin.",
    ],
  },
  {
    isbn: "978-602-0001-03-5",
    title: "Arsitektur Sistem Basis Data Relasional dan SQL",
    author: "Dr. Siti Nurhaliza",
    categoryName: "Basis Data & Sistem Informasi",
    synopsis:
      "Panduan lengkap perancangan basis data relasional, diagram ERD, normalisasi hingga BCNF, transaksi ACID, pengindeksan B-Tree, dan kueri SQL tingkat lanjut.",
    paragraphs: [
      "Bab 1: Model Relasional dan Perancangan ERD. Basis data relasional mengorganisasikan data ke dalam tabel dua dimensi yang memiliki baris (tuple) dan kolom (atribut). Entity-Relationship Diagram (ERD) membantu memodelkan entitas, atribut kunci primer, kunci asing, serta kardinalitas relasi sebelum diimplementasikan ke DDL.",
      "Bab 2: Normalisasi Skema Basis Data. Normalisasi bertujuan menghilangkan redundansi data dan anomali pembaruan. Bentuk normal pertama (1NF) memastikan nilai atomik, 2NF menghilangkan ketergantungan parsial, dan 3NF serta BCNF menghilangkan ketergantungan transitif antar atribut bukan kunci.",
      "Bab 3: Transaksi ACID dan Indeks B-Tree. Transaksi menjamin sifat Atomicity, Consistency, Isolation, dan Durability agar integritas data tetap terjaga saat terjadi akses konkuren atau kegagalan sistem. Pengindeksan B-Tree mempercepat pencarian baris pada tabel besar tanpa harus melakukan pemindaian tabel penuh.",
    ],
  },
  {
    isbn: "978-602-0001-04-2",
    title: "Rekayasa Perangkat Lunak dan Pengujian Sistem",
    author: "Budi Hartono, M.Kom.",
    categoryName: "Pemrograman & Rekayasa Perangkat Lunak",
    synopsis:
      "Konsep SDLC Waterfall dan Agile, arsitektur modular, pengujian unit dan integrasi, serta praktik keamanan aplikasi web modern.",
    paragraphs: [
      "Bab 1: Siklus Hidup Pengembangan Perangkat Lunak. Model Waterfall membagi proyek menjadi fase berurutan mulai dari analisis kebutuhan, perancangan arsitektur, implementasi kode, pengujian terstruktur, hingga pemeliharaan. Setiap fase memiliki keluaran terdokumentasi yang diverifikasi sebelum melangkah ke fase berikutnya.",
      "Bab 2: Arsitektur Modular dan Desain API. Pemisahan tanggung jawab (separation of concerns) menjaga agar logika bisnis tidak bercampur dengan lapisan antarmuka pengguna maupun akses penyimpanan. Validasi masukan pada batas sistem memastikan data eksternal yang tidak tepercaya tidak merusak integritas sistem.",
      "Bab 3: Strategi Pengujian Perangkat Lunak. Pengujian unit memverifikasi fungsi murni secara terisolasi, pengujian integrasi memeriksa kontrak antar modul dan basis data, sedangkan pengujian black-box dan uji beban memastikan sistem memenuhi kebutuhan fungsional serta target latensi di bawah beban konkuren.",
    ],
  },
  {
    isbn: "978-602-0001-05-9",
    title: "Pembelajaran Mesin dan Representasi Vektor",
    author: "Dr. Ratna Dewi",
    categoryName: "Kecerdasan Buatan & Sains Data",
    synopsis:
      "Pengantar machine learning, regresi, klasifikasi, neural network, serta teknik embedding teks dan pencarian kemiripan kosinus untuk sistem temu kembali informasi modern.",
    paragraphs: [
      "Bab 1: Konsep Dasar Pembelajaran Mesin. Pembelajaran mesin memungkinkan komputer mengenali pola dari data tanpa diprogram secara eksplisit untuk setiap aturan. Pada pembelajaran terawasi (supervised learning), model dilatih menggunakan pasangan fitur masukan dan label target untuk melakukan prediksi pada data baru.",
      "Bab 2: Embedding Teks dan Ruang Vektor Semantik. Berbeda dengan pencocokan kata kunci eksak, model embedding memetakan kalimat atau paragraf ke dalam vektor berdimensi tinggi sehingga teks dengan makna yang serupa berada berdekatan dalam ruang vektor.",
      "Bab 3: Cosine Similarity dan Temu Kembali Informasi. Kemiripan kosinus mengukur sudut antara dua vektor embedding dengan rentang nilai -1 hingga 1. Teknik ini banyak digunakan pada mesin pencari semantik dan sistem rekomendasi konten untuk menemukan dokumen paling relevan terhadap maksud kueri pengguna.",
    ],
  },
  {
    isbn: "978-602-0001-06-6",
    title: "Etika Kecerdasan Buatan di Pendidikan Tinggi",
    author: "Prof. Aditya Pratama",
    categoryName: "Kecerdasan Buatan & Sains Data",
    synopsis:
      "Kajian prinsip transparansi algoritma, privasi data mahasiswa, mitigasi bias model AI, serta tata kelola pemanfaatan kecerdasan buatan di lingkungan akademik dan perpustakaan.",
    paragraphs: [
      "Bab 1: Transparansi dan Keterjelasan Sistem AI. Dalam konteks pendidikan tinggi, sistem AI yang memberikan rekomendasi literatur atau penilaian harus bersikap jujur terhadap dasar keputusannya. Pengguna berhak mengetahui mengapa suatu hasil muncul tanpa klaim kecerdasan yang menyesatkan.",
      "Bab 2: Privasi Data dan Persetujuan Pengguna. Pengiriman kueri pencarian atau dokumen akademik ke layanan AI pihak ketiga memerlukan kebijakan privasi yang jelas. Lembaga pendidikan wajib memastikan materi yang diproses mematuhi hak cipta dan tidak membocorkan data pribadi mahasiswa.",
      "Bab 3: Mitigasi Bias dan Inklusivitas Akses. Sistem perpustakaan digital berbasis AI harus tetap menyediakan katalog yang dapat dijelajahi secara konvensional sebagai cadangan apabila layanan AI mengalami gangguan atau menghasilkan bias terhadap topik tertentu.",
    ],
  },
  {
    isbn: "978-602-0001-07-3",
    title: "Keamanan Jaringan Komputer dan Aplikasi Web",
    author: "Ir. Dimas Prasetyo",
    categoryName: "Jaringan Komputer & Keamanan Siber",
    synopsis:
      "Dasar protokol HTTPS/TLS, autentikasi OpenID Connect (SSO), pengendalian akses berbasis peran (RBAC), dan pencegahan kerentanan OWASP Top Ten pada aplikasi web.",
    paragraphs: [
      "Bab 1: Enkripsi Transport dan Autentikasi Terpusat. Protokol HTTPS mengenkripsi komunikasi antara browser dan server sehingga kredensial maupun sesi pengguna terlindungi dari penyadapan. Single Sign-On berbasis OpenID Connect mendelegasikan verifikasi identitas ke penyedia tepercaya tanpa menyimpan kata sandi di aplikasi.",
      "Bab 2: Pengendalian Akses Berlapis (RBAC dan RLS). Role-Based Access Control membatasi aksi berdasarkan peran pengguna seperti anggota, petugas, dan administrator. Pada arsitektur modern, otorisasi wajib ditegakkan di lapis antarmuka, endpoint API server, hingga Row-Level Security di level basis data.",
      "Bab 3: Pencegahan Kerentanan Web Umum. Validasi skema masukan mencegah injeksi SQL dan payload berbahaya, sedangkan penyimpanan berkas privat dengan tautan sementara (signed URL) mencegah akses tidak sah terhadap dokumen yang dilindungi.",
    ],
  },
  {
    isbn: "978-602-0001-08-0",
    title: "Probabilitas dan Statistika untuk Sains Data",
    author: "Dr. Maya Anggraini",
    categoryName: "Matematika & Statistika",
    synopsis:
      "Konsep peluang bersyarat, teorema Bayes, distribusi normal, uji hipotesis, serta metrik evaluasi sistem seperti presisi, recall, dan persentil latensi P95.",
    paragraphs: [
      "Bab 1: Peluang Dasar dan Teorema Bayes. Teori probabilitas menyediakan kerangka matematis untuk memodelkan ketidakpastian dalam fenomena dunia nyata. Teorema Bayes memperbarui probabilitas suatu hipotesis berdasarkan bukti atau observasi baru yang terkumpul.",
      "Bab 2: Distribusi Data dan Statistika Deskriptif. Pemahaman mengenai rata-rata, median, simpangan baku, serta persentil sangat penting dalam membaca data kinerja sistem. Persentil ke-95 (P95) jauh lebih akurat daripada rata-rata untuk menggambarkan pengalaman latensi terburuk yang dirasakan sebagian besar pengguna.",
      "Bab 3: Metrik Evaluasi Sistem Pencarian. Untuk menilai mutu sistem temu kembali informasi, digunakan metrik seperti Top-K Precision yang mengukur proporsi kueri uji yang berhasil menempatkan dokumen relevan di peringkat K teratas.",
    ],
  },
]

async function main() {
  loadEnvLocal()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY
  const geminiKey = process.env.GEMINI_API_KEY
  const embeddingModel = process.env.EMBEDDING_MODEL ?? "gemini-embedding-2"

  if (!supabaseUrl || !secretKey || !geminiKey) {
    throw new Error("Pastikan .env.local memiliki NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, dan GEMINI_API_KEY.")
  }

  const admin = createClient<Database>(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const ai = new GoogleGenAI({ apiKey: geminiKey })

  const { data: categories, error: catErr } = await admin
    .from("categories")
    .select("id, category_name")
  if (catErr || !categories) {
    throw new Error(`Gagal memuat kategori: ${catErr?.message}`)
  }

  const categoryMap = new Map<string, number>()
  for (const c of categories) {
    categoryMap.set(c.category_name, c.id)
  }

  for (const spec of DEMO_BOOKS) {
    const categoryId = categoryMap.get(spec.categoryName)
    if (!categoryId) {
      throw new Error(`Kategori "${spec.categoryName}" tidak ditemukan di database.`)
    }

    // Lewati jika judul sudah ada (idempoten)
    const { data: existing } = await admin
      .from("books")
      .select("id, indexing_status")
      .eq("title", spec.title)
      .is("deleted_at", null)
      .maybeSingle()

    if (existing && existing.indexing_status === "siap") {
      console.log(`[SKIP] "${spec.title}" sudah ada dan berstatus siap.`)
      continue
    }

    const pdfBuffer = buildSimplePdf(spec.title, spec.author, spec.paragraphs)
    const extracted = await extractText(new Uint8Array(pdfBuffer), { mergePages: true })
    const extractedStr = typeof extracted.text === "string" ? extracted.text : ""
    const { prepareBookChunks } = (await import(
      new URL("../lib/indexing/chunk.ts", import.meta.url).href
    )) as typeof import("../lib/indexing/chunk")
    const { chunks, isLimited } = prepareBookChunks(
      {
        title: spec.title,
        author: spec.author,
        categoryName: spec.categoryName,
        synopsis: spec.synopsis,
      },
      extractedStr
    )

    if (isLimited) {
      throw new Error(`Teks ekstraksi "${spec.title}" terlalu pendek (${extractedStr.length} char).`)
    }

    const filePath = `${randomUUID()}.pdf`
    const { error: uploadErr } = await admin.storage
      .from("books")
      .upload(filePath, pdfBuffer, {
        contentType: "application/pdf",
        upsert: false,
      })

    if (uploadErr) {
      throw new Error(`Gagal upload PDF "${spec.title}": ${uploadErr.message}`)
    }

    const sizeMb = Math.max(0.01, Math.round((pdfBuffer.byteLength / (1024 * 1024)) * 100) / 100)

    const { data: insertedBook, error: insertErr } = await admin
      .from("books")
      .insert({
        isbn: spec.isbn,
        title: spec.title,
        author: spec.author,
        category_id: categoryId,
        synopsis: spec.synopsis,
        indexing_status: "diproses",
      })
      .select("id")
      .single()

    if (insertErr || !insertedBook) {
      throw new Error(`Gagal insert buku "${spec.title}": ${insertErr?.message}`)
    }

    await admin.from("book_files").insert({
      book_id: insertedBook.id,
      file_path: filePath,
      file_format: "pdf",
      file_size_mb: sizeMb,
    })

    const embedRes = await ai.models.embedContent({
      model: embeddingModel,
      contents: chunks.map((text) => ({
        parts: [{ text: `title: ${spec.title} | text: ${text}` }],
      })),
      config: { outputDimensionality: 1536 },
    })

    const vectors = (embedRes.embeddings ?? []).map((e) => e.values ?? [])
    if (vectors.length !== chunks.length || vectors.some((v) => v.length !== 1536)) {
      throw new Error(`Dimensi embedding Gemini tidak sesuai untuk "${spec.title}".`)
    }

    const rows = chunks.map((content_chunk, chunk_index) => ({
      book_id: insertedBook.id,
      chunk_index,
      content_chunk,
      embedding_vector: JSON.stringify(vectors[chunk_index]),
      embedding_model: embeddingModel,
    }))

    const { error: embErr } = await admin.from("book_embeddings").insert(rows)
    if (embErr) {
      throw new Error(`Gagal simpan embeddings "${spec.title}": ${embErr.message}`)
    }

    await admin
      .from("books")
      .update({ indexing_status: "siap", indexing_error: null })
      .eq("id", insertedBook.id)

    console.log(`[OK] "${spec.title}" -> ${chunks.length} chunks terindeks (${embeddingModel}).`)
  }
}

main().catch((err) => {
  console.error("SEED ERROR:", err)
  process.exit(1)
})
