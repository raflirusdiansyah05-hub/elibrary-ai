import { getEmbeddingProvider } from "@/lib/ai"
import type { BookMetadataRow, MatchRow } from "@/lib/search/rank"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  buildRecommendationPayload,
  type RecommendationsResult,
} from "./payload"

export {
  buildRecommendationPayload,
  mapLatestBooks,
  type RecommendationBasis,
  type RecommendationsResult,
} from "./payload"

/**
 * Mengambil rekomendasi bacaan untuk anggota berdasarkan rata-rata vektor chunk 0
 * dari riwayat pinjaman (via RPC recommend_books). Jika belum ada riwayat,
 * mengembalikan maksimal 8 koleksi terbaru dengan basis 'terbaru'.
 */
export async function getRecommendationsForUser(
  userId: string,
  count = 8
): Promise<RecommendationsResult> {
  const admin = createAdminClient()
  const provider = getEmbeddingProvider()

  let matches: MatchRow[] = []
  let matchedBooks: BookMetadataRow[] = []

  try {
    const { data, error } = await admin.rpc("recommend_books", {
      p_user_id: userId,
      p_model: provider.model,
      p_count: count,
    })

    if (!error && data && data.length > 0) {
      matches = data as MatchRow[]
      const ids = matches.map((m) => m.book_id)
      const { data: booksData } = await admin
        .from("books")
        .select(
          "id, title, author, synopsis, category_id, categories(category_name), book_files(file_format)"
        )
        .in("id", ids)
        .is("deleted_at", null)

      matchedBooks = (booksData ?? []) as unknown as BookMetadataRow[]
    }
  } catch {
    matches = []
  }

  if (matches.length > 0 && matchedBooks.length > 0) {
    return buildRecommendationPayload(matches, matchedBooks, [])
  }

  const { data: latestData } = await admin
    .from("books")
    .select(
      "id, title, author, synopsis, category_id, categories(category_name), book_files(file_format)"
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(count)

  return buildRecommendationPayload(
    [],
    [],
    (latestData ?? []) as unknown as BookMetadataRow[]
  )
}
