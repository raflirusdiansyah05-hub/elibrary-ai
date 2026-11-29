import { describe, expect, it } from "vitest"
import { buildKeywordTokens } from "@/lib/search/keyword-search"
import { checkSearchRateLimit } from "@/lib/search/rate-limit"
import {
  mergeRankedBooks,
  type BookMetadataRow,
  type MatchRow,
} from "@/lib/search/rank"

const BOOKS: BookMetadataRow[] = [
  {
    id: "book-1",
    title: "Algoritma dan Struktur Data",
    author: "Rinaldi Munir",
    synopsis: "Pengantar struktur data dasar dan analisis kompleksitas.",
    category_id: 1,
    categories: { category_name: "Algoritma & Struktur Data" },
    book_files: [{ file_format: "pdf" }],
  },
  {
    id: "book-2",
    title: "Sistem Basis Data Relasional",
    author: "Abdul Kadir",
    synopsis: "Perancangan skema SQL dan normalisasi tabel.",
    category_id: 2,
    categories: { category_name: "Basis Data" },
    book_files: [{ file_format: "epub" }],
  },
]

describe("mergeRankedBooks", () => {
  it("mempertahankan urutan skor tertinggi dan melakukan deduplikasi per book_id", () => {
    const matches: MatchRow[] = [
      { book_id: "book-2", similarity: 0.842 },
      { book_id: "book-1", similarity: 0.715 },
      { book_id: "book-2", similarity: 0.61 },
    ]

    const merged = mergeRankedBooks(matches, BOOKS)
    expect(merged).toHaveLength(2)
    expect(merged[0].id).toBe("book-2")
    expect(merged[0].similarity).toBe(0.84)
    expect(merged[1].id).toBe("book-1")
    expect(merged[1].similarity).toBe(0.72)
  })

  it("memfilter hasil berdasarkan categoryId jika diberikan", () => {
    const matches: MatchRow[] = [
      { book_id: "book-2", similarity: 0.84 },
      { book_id: "book-1", similarity: 0.71 },
    ]

    const merged = mergeRankedBooks(matches, BOOKS, 1)
    expect(merged).toHaveLength(1)
    expect(merged[0].id).toBe("book-1")
  })
})

describe("buildKeywordTokens", () => {
  it("memecah kueri fallback leksikal menjadi token aman dan bersih", () => {
    const tokens = buildKeywordTokens("buku tentang algoritma% dasar, SQL!")
    expect(tokens).toEqual(["buku", "tentang", "algoritma", "dasar", "sql!"])
  })
})

describe("checkSearchRateLimit", () => {
  it("membatasi 20 permintaan per menit per pengguna", () => {
    const userId = "user-rate-test"
    const baseTime = 1_700_000_000_000

    for (let i = 0; i < 20; i++) {
      expect(checkSearchRateLimit(userId, baseTime + i * 100)).toEqual({
        allowed: true,
      })
    }

    const blocked = checkSearchRateLimit(userId, baseTime + 5000)
    expect(blocked.allowed).toBe(false)

    // Setelah jendela 60 detik berlalu, permintaan diizinkan lagi
    const afterWindow = checkSearchRateLimit(userId, baseTime + 61_000)
    expect(afterWindow.allowed).toBe(true)
  })
})
