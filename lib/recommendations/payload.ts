import type { SearchBookResult } from "@/lib/search/keyword-search"
import {
  mergeRankedBooks,
  type BookMetadataRow,
  type MatchRow,
} from "@/lib/search/rank"

export type RecommendationBasis = "riwayat" | "terbaru"

export interface RecommendationsResult {
  basis: RecommendationBasis
  books: SearchBookResult[]
}

export function mapLatestBooks(rows: BookMetadataRow[]): SearchBookResult[] {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author,
    synopsis: row.synopsis,
    category_id: row.category_id,
    category_name: row.categories?.category_name ?? "Umum",
    file_format: row.book_files?.[0]?.file_format ?? null,
    similarity: null,
  }))
}

export function buildRecommendationPayload(
  matches: MatchRow[],
  matchedBooks: BookMetadataRow[],
  latestBooks: BookMetadataRow[]
): RecommendationsResult {
  if (matches.length > 0) {
    const ranked = mergeRankedBooks(matches, matchedBooks)
    if (ranked.length > 0) {
      return { basis: "riwayat", books: ranked }
    }
  }

  return {
    basis: "terbaru",
    books: mapLatestBooks(latestBooks),
  }
}
