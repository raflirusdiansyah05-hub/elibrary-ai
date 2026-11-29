import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import {
  isBorrowingReadable,
  SIGNED_URL_TTL_SECONDS,
} from "@/lib/borrowing/rules"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { borrowingIdParamSchema } from "@/lib/validations/borrowing"

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireRole(["anggota"])
  if (errorResponse) return errorResponse

  const { id } = await context.params
  const idCheck = borrowingIdParamSchema.safeParse(id)
  if (!idCheck.success) {
    return NextResponse.json(
      {
        error: {
          message: "ID pinjaman tidak valid.",
          code: "INVALID_BORROWING_ID",
        },
      },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data: borrowing, error } = await supabase
    .from("borrowings")
    .select("id, user_id, book_id, status, due_date")
    .eq("id", idCheck.data)
    .maybeSingle()

  if (error) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal memeriksa status pinjaman.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  if (!borrowing || borrowing.user_id !== user.id) {
    return NextResponse.json(
      {
        error: {
          message: "Pinjaman tidak ditemukan.",
          code: "BORROWING_NOT_FOUND",
        },
      },
      { status: 404 }
    )
  }

  if (!isBorrowingReadable(borrowing, user.id)) {
    return NextResponse.json(
      {
        error: {
          message:
            "Masa pinjaman telah berakhir atau buku sudah dikembalikan. Pinjam kembali untuk membaca.",
          code: "BORROWING_NOT_ACTIVE",
        },
      },
      { status: 409 }
    )
  }

  // book_files dibaca melalui admin client setelah verifikasi pinjaman aktif,
  // karena RLS book_files hanya membuka akses langsung untuk pustakawan.
  const admin = createAdminClient()
  const { data: book, error: bookError } = await admin
    .from("books")
    .select(
      "id, title, author, deleted_at, book_files(file_path, file_format)"
    )
    .eq("id", borrowing.book_id)
    .maybeSingle()

  const files = (book?.book_files ?? []) as Array<{
    file_path: string
    file_format: "pdf" | "epub"
  }>
  const file = files[0]

  if (bookError || !book || book.deleted_at || !file) {
    return NextResponse.json(
      {
        error: {
          message: "Berkas e-book tidak tersedia.",
          code: "BOOK_FILE_NOT_FOUND",
        },
      },
      { status: 404 }
    )
  }

  const { data: signed, error: signError } = await admin.storage
    .from("books")
    .createSignedUrl(file.file_path, SIGNED_URL_TTL_SECONDS)

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal membuat tautan baca sementara.",
          code: "STORAGE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    data: {
      signed_url: signed.signedUrl,
      file_format: file.file_format,
      expires_in: SIGNED_URL_TTL_SECONDS,
      book: {
        id: book.id,
        title: book.title,
        author: book.author,
      },
    },
  })
}
