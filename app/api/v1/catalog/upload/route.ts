import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { uploadBookSchema } from "@/lib/validations/catalog"

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireRole(["pustakawan"])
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

  const parsed = uploadBookSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message:
            parsed.error.issues[0]?.message ?? "Data buku yang dikirim tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const input = parsed.data
  const admin = createAdminClient()

  // Pastikan file benar-benar sudah diunggah ke bucket privat 'books'
  const { data: listedFiles, error: listError } = await admin.storage
    .from("books")
    .list("", { search: input.file_path, limit: 10 })

  const fileExists = (listedFiles ?? []).some(
    (item) => item.name === input.file_path
  )

  if (listError || !fileExists) {
    return NextResponse.json(
      {
        error: {
          message:
            "Berkas e-book tidak ditemukan di penyimpanan. Silakan unggah ulang berkas.",
          code: "FILE_NOT_FOUND_IN_STORAGE",
        },
      },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data: book, error: bookError } = await supabase
    .from("books")
    .insert({
      isbn: input.isbn,
      title: input.title,
      author: input.author,
      category_id: input.category_id,
      synopsis: input.synopsis,
      indexing_status: "belum",
    })
    .select("id, title, author, category_id, indexing_status, created_at")
    .single()

  if (bookError || !book) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal menyimpan metadata buku.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  const { error: fileError } = await supabase.from("book_files").insert({
    book_id: book.id,
    file_path: input.file_path,
    file_format: input.file_format,
    file_size_mb: input.file_size_mb,
  })

  if (fileError) {
    // Bersihkan baris books jika insert book_files gagal
    await admin.from("books").delete().eq("id", book.id)
    return NextResponse.json(
      {
        error: {
          message: "Gagal menautkan berkas e-book ke buku.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { book } }, { status: 201 })
}
