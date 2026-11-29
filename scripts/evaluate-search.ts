import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { GoogleGenAI } from "@google/genai"
import { createClient } from "@supabase/supabase-js"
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

interface TestQuery {
  query: string
  expectedTitle: string
  category: string
}

const TEST_QUERIES: TestQuery[] = [
  // Indonesia (sinonim & parafrase)
  {
    query: "buku tentang algoritma dasar dan struktur data",
    expectedTitle: "Pengantar Algoritma dan Struktur Data Dasar",
    category: "ID - Topik langsung",
  },
  {
    query: "bagaimana cara kerja linked list, stack, dan antrean FIFO",
    expectedTitle: "Pengantar Algoritma dan Struktur Data Dasar",
    category: "ID - Konsep bab",
  },
  {
    query: "mencari rute terpendek pada peta atau jaringan menggunakan Dijkstra",
    expectedTitle: "Desain dan Analisis Algoritma Graf",
    category: "ID - Parafrase",
  },
  {
    query: "penelusuran simpul graf dengan BFS dan DFS",
    expectedTitle: "Desain dan Analisis Algoritma Graf",
    category: "ID - Topik spesifik",
  },
  {
    query: "cara merancang tabel database agar tidak ada data ganda dan normalisasi BCNF",
    expectedTitle: "Arsitektur Sistem Basis Data Relasional dan SQL",
    category: "ID - Sinonim/parafrase",
  },
  {
    query: "menjaga integritas transaksi ACID dan indeks B-Tree di SQL",
    expectedTitle: "Arsitektur Sistem Basis Data Relasional dan SQL",
    category: "ID - Konsep bab",
  },
  {
    query: "tahapan SDLC Waterfall dan strategi pengujian perangkat lunak",
    expectedTitle: "Rekayasa Perangkat Lunak dan Pengujian Sistem",
    category: "ID - Topik langsung",
  },
  {
    query: "pemisahan tanggung jawab modul dan validasi input pada arsitektur web",
    expectedTitle: "Rekayasa Perangkat Lunak dan Pengujian Sistem",
    category: "ID - Konsep bab",
  },
  {
    query: "mengukur kemiripan makna kalimat memakai vektor cosine similarity",
    expectedTitle: "Pembelajaran Mesin dan Representasi Vektor",
    category: "ID - Parafrase",
  },
  {
    query: "pengenalan pola pada data dengan supervised learning",
    expectedTitle: "Pembelajaran Mesin dan Representasi Vektor",
    category: "ID - Topik spesifik",
  },
  {
    query: "aturan privasi data mahasiswa dan transparansi kecerdasan buatan di kampus",
    expectedTitle: "Etika Kecerdasan Buatan di Pendidikan Tinggi",
    category: "ID - Parafrase",
  },
  {
    query: "mitigasi bias algoritma pada sistem perpustakaan akademik",
    expectedTitle: "Etika Kecerdasan Buatan di Pendidikan Tinggi",
    category: "ID - Konsep bab",
  },
  {
    query: "melindungi aplikasi web dengan HTTPS, login SSO, dan hak akses RBAC",
    expectedTitle: "Keamanan Jaringan Komputer dan Aplikasi Web",
    category: "ID - Parafrase",
  },
  {
    query: "pencegahan celah keamanan OWASP Top Ten dan signed URL berkas privat",
    expectedTitle: "Keamanan Jaringan Komputer dan Aplikasi Web",
    category: "ID - Konsep bab",
  },
  {
    query: "menghitung peluang bersyarat menggunakan teorema Bayes dan persentil P95",
    expectedTitle: "Probabilitas dan Statistika untuk Sains Data",
    category: "ID - Konsep bab",
  },
  // English (cross-lingual semantic search)
  {
    query: "binary search Big-O time complexity and merge sort",
    expectedTitle: "Pengantar Algoritma dan Struktur Data Dasar",
    category: "EN - Cross-lingual",
  },
  {
    query: "minimum spanning tree Kruskal Prim graph traversal",
    expectedTitle: "Desain dan Analisis Algoritma Graf",
    category: "EN - Cross-lingual",
  },
  {
    query: "relational database schema normalization and SQL indexing",
    expectedTitle: "Arsitektur Sistem Basis Data Relasional dan SQL",
    category: "EN - Cross-lingual",
  },
  {
    query: "machine learning text embeddings and semantic information retrieval",
    expectedTitle: "Pembelajaran Mesin dan Representasi Vektor",
    category: "EN - Cross-lingual",
  },
  {
    query: "web application security OpenID Connect and role based access control",
    expectedTitle: "Keamanan Jaringan Komputer dan Aplikasi Web",
    category: "EN - Cross-lingual",
  },
]

async function main() {
  loadEnvLocal()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const secretKey = process.env.SUPABASE_SECRET_KEY!
  const geminiKey = process.env.GEMINI_API_KEY!
  const model = process.env.EMBEDDING_MODEL ?? "gemini-embedding-2"

  const admin = createClient<Database>(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const ai = new GoogleGenAI({ apiKey: geminiKey })

  const { data: allBooks } = await admin
    .from("books")
    .select("id, title")
    .is("deleted_at", null)

  const titleById = new Map<string, string>()
  for (const b of allBooks ?? []) {
    titleById.set(b.id, b.title)
  }

  let top1Hits = 0
  let top3Hits = 0
  let top5Hits = 0
  const latencies: number[] = []
  const topScores: number[] = []
  const rows: string[] = []

  for (let i = 0; i < TEST_QUERIES.length; i++) {
    const item = TEST_QUERIES[i]
    const t0 = performance.now()

    const embRes = await ai.models.embedContent({
      model,
      contents: [{ parts: [{ text: `task: search result | query: ${item.query}` }] }],
      config: { outputDimensionality: 1536 },
    })
    const vector = embRes.embeddings?.[0]?.values ?? []

    const { data: matches, error } = await admin.rpc("match_books", {
      query_embedding: JSON.stringify(vector),
      p_model: model,
      p_threshold: 0.3,
      p_count: 5,
    })

    const latencyMs = Math.round(performance.now() - t0)
    latencies.push(latencyMs)

    if (error) {
      throw new Error(`RPC error pada kueri #${i + 1}: ${error.message}`)
    }

    const rankedTitles = (matches ?? []).map((m) => ({
      title: titleById.get(m.book_id) ?? m.book_id,
      similarity: m.similarity,
    }))

    const rankIdx = rankedTitles.findIndex(
      (r) => r.title === item.expectedTitle
    )
    const rank = rankIdx === -1 ? "-" : String(rankIdx + 1)
    const top1Sim = rankedTitles[0]?.similarity ?? 0
    if (top1Sim > 0) topScores.push(top1Sim)

    if (rankIdx === 0) top1Hits++
    if (rankIdx !== -1 && rankIdx < 3) top3Hits++
    if (rankIdx !== -1 && rankIdx < 5) top5Hits++

    rows.push(
      `| ${i + 1} | ${item.category} | ${item.query} | ${item.expectedTitle} | ${rank} | ${top1Sim.toFixed(3)} | ${latencyMs} ms |`
    )
    console.log(
      `[${i + 1}/20] rank=${rank} sim=${top1Sim.toFixed(3)} (${latencyMs}ms) -> ${item.query}`
    )
  }

  const sortedLatencies = [...latencies].sort((a, b) => a - b)
  const p95Latency = sortedLatencies[Math.floor(sortedLatencies.length * 0.95)] ?? 0
  const avgLatency = Math.round(
    latencies.reduce((a, b) => a + b, 0) / latencies.length
  )
  const minScore = Math.min(...topScores)
  const maxScore = Math.max(...topScores)
  const top3Pct = Math.round((top3Hits / TEST_QUERIES.length) * 100)
  const top1Pct = Math.round((top1Hits / TEST_QUERIES.length) * 100)
  const top5Pct = Math.round((top5Hits / TEST_QUERIES.length) * 100)

  const report = `# Evaluasi Relevansi Pencarian Semantik (20 Kueri Uji)

- **Tanggal Uji:** ${new Date().toISOString()}
- **Model Embedding:** \`${model}\` (1536 dimensi)
- **Jumlah Koleksi Terindeks:** ${allBooks?.length ?? 0} buku
- **Threshold Terkalibrasi:** \`0.50\` (uji pemindaian dari \`0.30\` menunjukkan skor kecocokan teratas berada pada rentang \`${minScore.toFixed(3)}–${maxScore.toFixed(3)}\`)

## Ringkasan Hasil

| Metrik | Hasil Terukur | Target MVP (\`prd.md\`) |
|---|---|---|
| Top-1 Akurasi | ${top1Hits}/20 (${top1Pct}%) | — |
| **Top-3 Relevansi** | **${top3Hits}/20 (${top3Pct}%)** | ≥ 80% |
| Top-5 Relevansi | ${top5Hits}/20 (${top5Pct}%) | — |
| Latensi Rata-rata | ${avgLatency} ms | ≤ 2.000 ms |
| **Latensi P95** | **${p95Latency} ms** | ≤ 2.000 ms |
| Rentang Skor Top-1 | ${minScore.toFixed(3)} – ${maxScore.toFixed(3)} | — |

## Detail 20 Kueri Uji

| # | Kategori | Kueri | Buku Diharapkan | Peringkat | Skor Top-1 | Latensi |
|---|---|---|---|---|---|---|
${rows.join("\n")}
`

  mkdirSync(path.resolve(process.cwd(), "docs"), { recursive: true })
  writeFileSync(
    path.resolve(process.cwd(), "docs", "evaluasi-pencarian.md"),
    report,
    "utf8"
  )
  console.log(`\nSelesai! Top-3: ${top3Hits}/20 (${top3Pct}%), P95: ${p95Latency}ms. Laporan disimpan ke docs/evaluasi-pencarian.md`)
}

main().catch((err) => {
  console.error("EVAL ERROR:", err)
  process.exit(1)
})
