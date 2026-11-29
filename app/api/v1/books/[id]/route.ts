import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { bookIdParamSchema } from "@/lib/validations/catalog"

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireRole([
    "anggota",
    "pustakawan",
    "administrator",
  ])
  if (errorResponse) return errorResponse

  const { id } = await context.params
  const idCheck = bookIdParamSchema.safeParse(id)
  if (!idCheck.success) {
    return NextResponse.json(
      { error: { message: "ID buku tidak valid.", code: "INVALID_BOOK_ID" } },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data: book, error } = await supabase
    .from("books")
    .select(
      "id, isbn, title, author, category_id, synopsis, indexing_status, indexing_error, created_at, updated_at, categories(id, category_name), book_files(file_format, file_size_mb)"
    )
    .eq("id", idCheck.data)
    .is("deleted_at", null)
    .maybeSingle()

  if (error) {
    return NextResponse.json(
      { error: { message: "Gagal memuat detail buku.", code: "DATABASE_ERROR" } },
      { status: 500 }
    )
  }

  if (!book) {
    return NextResponse.json(
      { error: { message: "Buku tidak ditemukan.", code: "BOOK_NOT_FOUND" } },
      { status: 404 }
    )
  }

  let activeBorrowing: { id: string; due_date: string } | null = null
  if (user.role === "anggota") {
    const { data: borrowing } = await supabase
      .from("borrowings")
      .select("id, due_date")
      .eq("user_id", user.id)
      .eq("book_id", book.id)
      .eq("status", "dipinjam")
      .gt("due_date", new Date().toISOString())
      .maybeSingle()

    activeBorrowing = borrowing ?? null
  }

  return NextResponse.json({
    data: {
      book,
      active_borrowing: activeBorrowing,
    },
  })
}
