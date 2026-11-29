import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { booksQuerySchema } from "@/lib/validations/catalog"

function escapeLikePattern(input: string): string {
  return input.replace(/[%_,()]/g, " ").trim()
}

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireRole([
    "anggota",
    "pustakawan",
    "administrator",
  ])
  if (errorResponse) return errorResponse

  const parsed = booksQuerySchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
    category_id: request.nextUrl.searchParams.get("category_id") ?? undefined,
    page: request.nextUrl.searchParams.get("page") ?? 1,
    page_size: request.nextUrl.searchParams.get("page_size") ?? 12,
  })

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: "Parameter pencarian katalog tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const { q, category_id, page, page_size } = parsed.data
  const from = (page - 1) * page_size
  const to = from + page_size - 1

  const supabase = await createClient()
  let query = supabase
    .from("books")
    .select(
      "id, isbn, title, author, category_id, synopsis, indexing_status, created_at, categories(id, category_name), book_files(file_format, file_size_mb)",
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(from, to)

  if (category_id !== undefined) {
    query = query.eq("category_id", category_id)
  }

  const sanitizedQ = escapeLikePattern(q)
  if (sanitizedQ.length > 0) {
    query = query.or(
      `title.ilike.%${sanitizedQ}%,author.ilike.%${sanitizedQ}%`
    )
  }

  const { data, count, error } = await query
  if (error) {
    return NextResponse.json(
      { error: { message: "Gagal memuat katalog buku.", code: "DATABASE_ERROR" } },
      { status: 500 }
    )
  }

  const totalItems = count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / page_size))

  return NextResponse.json({
    data: {
      books: data ?? [],
      pagination: {
        page,
        page_size,
        total_items: totalItems,
        total_pages: totalPages,
      },
    },
  })
}
