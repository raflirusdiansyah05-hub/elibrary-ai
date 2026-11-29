import { describe, expect, it } from "vitest"
import { buildRecommendationPayload } from "@/lib/recommendations/payload"
import type { BookMetadataRow, MatchRow } from "@/lib/search/rank"

const BOOK_A: BookMetadataRow = {
  id: "a",
  title: "Matematika Diskrit",
  author: "Penulis A",
  synopsis: "Logika, himpunan, dan teori graf.",
  category_id: 1,
  categories: { category_name: "Matematika" },
  book_files: [{ file_format: "pdf" }],
}

const BOOK_B: BookMetadataRow = {
  id: "b",
  title: "Koleksi Terbaru",
  author: "Penulis B",
  synopsis: "Buku terbaru di perpustakaan.",
  category_id: 2,
  categories: { category_name: "Pemrograman" },
  book_files: [{ file_format: "epub" }],
}

describe("buildRecommendationPayload", () => {
  it("mengembalikan basis 'riwayat' saat terdapat kecocokan vektor dari riwayat pinjaman", () => {
    const matches: MatchRow[] = [{ book_id: "a", similarity: 0.78 }]
    const payload = buildRecommendationPayload(matches, [BOOK_A], [BOOK_B])

    expect(payload.basis).toBe("riwayat")
    expect(payload.books).toHaveLength(1)
    expect(payload.books[0].id).toBe("a")
    expect(payload.books[0].similarity).toBe(0.78)
  })

  it("mengembalikan basis 'terbaru' (cold-start) jika belum ada riwayat pinjaman", () => {
    const payload = buildRecommendationPayload([], [], [BOOK_B])

    expect(payload.basis).toBe("terbaru")
    expect(payload.books).toHaveLength(1)
    expect(payload.books[0].id).toBe("b")
    expect(payload.books[0].similarity).toBeNull()
  })
})
