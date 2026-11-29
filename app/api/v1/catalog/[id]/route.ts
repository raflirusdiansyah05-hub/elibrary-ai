import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { indexBook } from "@/lib/indexing/index-book"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { bookIdParamSchema, updateBookSchema } from "@/lib/validations/catalog"

export const maxDuration = 300

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireRole(["pustakawan"])
  if (errorResponse) return errorResponse

  const { id } = await context.params
  const idCheck = bookIdParamSchema.safeParse(id)
  if (!idCheck.success) {
    return NextResponse.json(
      { error: { message: "ID buku tidak valid.", code: "INVALID_BOOK_ID" } },
      { status: 400 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: { message: "Format JSON tidak valid.", code: "INVALID_JSON" } },
      { status: 400 }
    )
  }

  const parsed = updateBookSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: parsed.error.issues[0]?.message ?? "Data perubahan tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const input = parsed.data
  const needsReindex =
    input.title !== undefined ||
    input.author !== undefined ||
    input.category_id !== undefined ||
    input.synopsis !== undefined

  const supabase = await createClient()
  const { data: updated, error } = await supabase
    .from("books")
    .update({
      ...input,
      ...(needsReindex ? { indexing_status: "belum", indexing_error: null } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", idCheck.data)
    .is("deleted_at", null)
    .select("id, isbn, title, author, category_id, synopsis, indexing_status")
    .maybeSingle()

  if (error) {
    return NextResponse.json(
      { error: { message: "Gagal memperbarui metadata buku.", code: "DATABASE_ERROR" } },
      { status: 500 }
    )
  }

  if (!updated) {
    return NextResponse.json(
      { error: { message: "Buku tidak ditemukan.", code: "BOOK_NOT_FOUND" } },
      { status: 404 }
    )
  }

  if (needsReindex) {
    try {
      const indexResult = await indexBook(updated.id)
      return NextResponse.json({
        data: {
          book: { ...updated, indexing_status: indexResult.indexing_status },
          indexing: indexResult,
        },
      })
    } catch {
      return NextResponse.json({ data: { book: updated } })
    }
  }

  return NextResponse.json({ data: { book: updated } })
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireRole(["pustakawan"])
  if (errorResponse) return errorResponse

  const { id } = await context.params
  const idCheck = bookIdParamSchema.safeParse(id)
  if (!idCheck.success) {
    return NextResponse.json(
      { error: { message: "ID buku tidak valid.", code: "INVALID_BOOK_ID" } },
      { status: 400 }
    )
  }

  const admin = createAdminClient()
  const { data: book, error: bookError } = await admin
    .from("books")
    .select("id, book_files(file_path)")
    .eq("id", idCheck.data)
    .is("deleted_at", null)
    .maybeSingle()

  if (bookError) {
    return NextResponse.json(
      { error: { message: "Gagal memeriksa data buku.", code: "DATABASE_ERROR" } },
      { status: 500 }
    )
  }

  if (!book) {
    return NextResponse.json(
      { error: { message: "Buku tidak ditemukan.", code: "BOOK_NOT_FOUND" } },
      { status: 404 }
    )
  }

  const { count: activeBorrowingsCount, error: borrowCountError } = await admin
    .from("borrowings")
    .select("id", { count: "exact", head: true })
    .eq("book_id", idCheck.data)
    .eq("status", "dipinjam")

  if (borrowCountError) {
    return NextResponse.json(
      { error: { message: "Gagal memeriksa status pinjaman buku.", code: "DATABASE_ERROR" } },
      { status: 500 }
    )
  }

  if ((activeBorrowingsCount ?? 0) > 0) {
    return NextResponse.json(
      {
        error: {
          message: "Buku tidak dapat dihapus karena masih ada pinjaman aktif.",
          code: "ACTIVE_BORROWINGS_EXIST",
        },
      },
      { status: 409 }
    )
  }

  const files = (book.book_files ?? []) as Array<{ file_path: string }>
  const filePaths = files.map((f) => f.file_path)

  // Soft-delete buku agar riwayat pinjaman tetap terjaga, lalu bersihkan embedding & file
  const { error: deleteBookError } = await admin
    .from("books")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", idCheck.data)

  if (deleteBookError) {
    return NextResponse.json(
      { error: { message: "Gagal menghapus buku.", code: "DATABASE_ERROR" } },
      { status: 500 }
    )
  }

  await admin.from("book_embeddings").delete().eq("book_id", idCheck.data)
  await admin.from("book_files").delete().eq("book_id", idCheck.data)

  if (filePaths.length > 0) {
    await admin.storage.from("books").remove(filePaths)
  }

  return NextResponse.json({ data: { deleted_id: idCheck.data } })
}
