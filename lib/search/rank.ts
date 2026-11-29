import type { SearchBookResult } from "./keyword-search"

export interface MatchRow {
  book_id: string
  similarity: number
}

export interface BookMetadataRow {
  id: string
  title: string
  author: string
  synopsis: string
  category_id: number
  categories: { category_name?: string } | null
  book_files: Array<{ file_format?: string }> | null
}

/**
 * Menggabungkan hasil skor dari match_books dengan metadata buku sambil mempertahankan
 * urutan peringkat skor tertinggi serta melakukan deduplikasi per book_id.
 */
export function mergeRankedBooks(
  matches: MatchRow[],
  books: BookMetadataRow[],
  categoryId?: number
): SearchBookResult[] {
  const bookMap = new Map<string, BookMetadataRow>()
  for (const b of books) {
    bookMap.set(b.id, b)
  }

  const seen = new Set<string>()
  const results: SearchBookResult[] = []

  for (const match of matches) {
    if (seen.has(match.book_id)) continue
    const book = bookMap.get(match.book_id)
    if (!book) continue
    if (categoryId !== undefined && book.category_id !== categoryId) continue

    seen.add(match.book_id)
    results.push({
      id: book.id,
      title: book.title,
      author: book.author,
      synopsis: book.synopsis,
      category_id: book.category_id,
      category_name: book.categories?.category_name ?? "Umum",
      file_format: book.book_files?.[0]?.file_format ?? null,
      similarity: Math.round(match.similarity * 100) / 100,
    })
  }

  return results
}
