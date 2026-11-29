import type { createAdminClient } from "@/lib/supabase/admin"

export interface SearchBookResult {
  id: string
  title: string
  author: string
  synopsis: string
  category_id: number
  category_name: string
  file_format: string | null
  similarity: number | null
}

function escapeLikePattern(input: string): string {
  return input.replace(/[%_,()]/g, " ").trim()
}

export function buildKeywordTokens(query: string): string[] {
  return escapeLikePattern(query)
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .slice(0, 5)
}

/**
 * Pencarian cadangan berbasis kata kunci (judul, penulis, sinopsis) ketika layanan AI gagal/timeout.
 */
export async function runKeywordSearch(
  admin: ReturnType<typeof createAdminClient>,
  query: string,
  options: { categoryId?: number; limit?: number } = {}
): Promise<SearchBookResult[]> {
  const limit = options.limit ?? 10
  const escaped = escapeLikePattern(query)
  const tokens = buildKeywordTokens(query)

  let dbQuery = admin
    .from("books")
    .select(
      "id, title, author, synopsis, category_id, categories(category_name), book_files(file_format)"
    )
    .is("deleted_at", null)
    .limit(limit)

  if (options.categoryId !== undefined) {
    dbQuery = dbQuery.eq("category_id", options.categoryId)
  }

  const terms = tokens.length > 0 ? tokens : escaped ? [escaped] : []
  if (terms.length > 0) {
    const filters = terms.flatMap((t) => [
      `title.ilike.%${t}%`,
      `author.ilike.%${t}%`,
      `synopsis.ilike.%${t}%`,
    ])
    dbQuery = dbQuery.or(filters.join(","))
  }

  const { data, error } = await dbQuery
  if (error || !data) {
    return []
  }

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author,
    synopsis: row.synopsis,
    category_id: row.category_id,
    category_name:
      (row.categories as { category_name?: string } | null)?.category_name ??
      "Umum",
    file_format:
      (row.book_files as Array<{ file_format?: string }> | null)?.[0]
        ?.file_format ?? null,
    similarity: null,
  }))
}
