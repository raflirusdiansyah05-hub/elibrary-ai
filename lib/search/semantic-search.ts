import { getEmbeddingProvider } from "@/lib/ai"
import { createAdminClient } from "@/lib/supabase/admin"
import { runKeywordSearch, type SearchBookResult } from "./keyword-search"
import {
  mergeRankedBooks,
  type BookMetadataRow,
  type MatchRow,
} from "./rank"

export { mergeRankedBooks, type BookMetadataRow, type MatchRow } from "./rank"

export type SearchMode = "semantik" | "kata_kunci"

export interface SemanticSearchResponse {
  mode: SearchMode
  results: SearchBookResult[]
  duration_ms: number
}

const AI_SEARCH_TIMEOUT_MS = 1500

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("AI_SEARCH_TIMEOUT"))
    }, ms)
    promise.then(
      (val) => {
        clearTimeout(timer)
        resolve(val)
      },
      (err) => {
        clearTimeout(timer)
        reject(err)
      }
    )
  })
}

/**
 * Menjalankan pencarian semantik via EmbeddingProvider + RPC match_books.
 * Jika embedding/RPC gagal atau melewati batas 1,5 detik, otomatis beralih ke keyword search.
 */
export async function runSemanticSearch(
  query: string,
  options: { categoryId?: number; limit?: number } = {}
): Promise<SemanticSearchResponse> {
  const startedAt = Date.now()
  const limit = options.limit ?? 10
  const admin = createAdminClient()

  try {
    const provider = getEmbeddingProvider()

    const matches = await withTimeout(
      (async () => {
        const queryVector = await provider.embedQuery(query)
        const rpcCount = options.categoryId !== undefined ? 30 : limit

        const { data, error } = await admin.rpc("match_books", {
          query_embedding: JSON.stringify(queryVector),
          p_model: provider.model,
          p_threshold: provider.searchThreshold,
          p_count: rpcCount,
        })

        if (error) {
          throw new Error(error.message)
        }
        return (data ?? []) as MatchRow[]
      })(),
      AI_SEARCH_TIMEOUT_MS
    )

    if (matches.length === 0) {
      const durationMs = Date.now() - startedAt
      console.info("[semantic-search]", {
        mode: "semantik",
        count: 0,
        durationMs,
      })
      return { mode: "semantik", results: [], duration_ms: durationMs }
    }

    const bookIds = matches.map((m) => m.book_id)
    const { data: booksData, error: booksError } = await admin
      .from("books")
      .select(
        "id, title, author, synopsis, category_id, categories(category_name), book_files(file_format)"
      )
      .in("id", bookIds)
      .is("deleted_at", null)

    if (booksError) {
      throw new Error(booksError.message)
    }

    const results = mergeRankedBooks(
      matches,
      (booksData ?? []) as unknown as BookMetadataRow[],
      options.categoryId
    ).slice(0, limit)

    const durationMs = Date.now() - startedAt
    console.info("[semantic-search]", {
      mode: "semantik",
      count: results.length,
      durationMs,
    })

    return {
      mode: "semantik",
      results,
      duration_ms: durationMs,
    }
  } catch (err) {
    console.warn("[semantic-search] fallback ke kata kunci:", {
      reason: err instanceof Error ? err.message : "unknown",
    })
    const fallbackResults = await runKeywordSearch(admin, query, {
      categoryId: options.categoryId,
      limit,
    })
    const durationMs = Date.now() - startedAt
    console.info("[semantic-search]", {
      mode: "kata_kunci",
      count: fallbackResults.length,
      durationMs,
    })

    return {
      mode: "kata_kunci",
      results: fallbackResults,
      duration_ms: durationMs,
    }
  }
}
