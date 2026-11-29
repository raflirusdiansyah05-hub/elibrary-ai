import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import {
  mapBorrowingSqlError,
  type BorrowingStatus,
} from "@/lib/borrowing/rules"
import { createClient } from "@/lib/supabase/server"
import { createBorrowingSchema } from "@/lib/validations/borrowing"

export async function GET() {
  const { user, errorResponse } = await requireRole(["anggota"])
  if (errorResponse) return errorResponse

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("borrowings")
    .select(
      "id, book_id, borrow_date, due_date, return_date, extension_count, status, books(id, title, author, categories(category_name), book_files(file_format, file_size_mb))"
    )
    .eq("user_id", user.id)
    .order("borrow_date", { ascending: false })

  if (error) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal memuat daftar pinjaman.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  const nowMs = Date.now()
  const active: typeof formatted = []
  const history: typeof formatted = []

  const formatted = (data ?? []).map((row) => {
    const isOverdue =
      row.status === "dipinjam" && new Date(row.due_date).getTime() <= nowMs
    const effectiveStatus: BorrowingStatus = isOverdue
      ? "kedaluwarsa"
      : (row.status as BorrowingStatus)

    const book = row.books as {
      id: string
      title: string
      author: string
      categories: { category_name?: string } | null
      book_files: Array<{ file_format?: string; file_size_mb?: number }> | null
    } | null

    return {
      id: row.id,
      book_id: row.book_id,
      borrow_date: row.borrow_date,
      due_date: row.due_date,
      return_date: row.return_date,
      extension_count: row.extension_count,
      status: effectiveStatus,
      book: book
        ? {
            id: book.id,
            title: book.title,
            author: book.author,
            category_name: book.categories?.category_name ?? "Umum",
            file_format: book.book_files?.[0]?.file_format ?? null,
          }
        : null,
    }
  })

  for (const item of formatted) {
    if (item.status === "dipinjam") {
      active.push(item)
    } else {
      history.push(item)
    }
  }

  return NextResponse.json({
    data: {
      active,
      history,
    },
  })
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireRole(["anggota"])
  if (errorResponse) return errorResponse

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: { message: "Format JSON tidak valid.", code: "INVALID_JSON" } },
      { status: 400 }
    )
  }

  const parsed = createBorrowingSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: parsed.error.issues[0]?.message ?? "ID buku tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("borrow_book", {
    p_book_id: parsed.data.book_id,
  })

  if (error) {
    const mapped = mapBorrowingSqlError(error.message)
    return NextResponse.json(
      { error: { message: mapped.message, code: mapped.code } },
      { status: mapped.status }
    )
  }

  return NextResponse.json({ data: { borrowing: data } }, { status: 201 })
}
