import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { indexBook } from "@/lib/indexing/index-book"
import { bookIdParamSchema } from "@/lib/validations/catalog"

export const maxDuration = 300

export async function POST(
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

  try {
    const result = await indexBook(idCheck.data)
    return NextResponse.json({ data: result })
  } catch (err) {
    if (err instanceof Error && err.message === "BOOK_NOT_FOUND") {
      return NextResponse.json(
        { error: { message: "Buku tidak ditemukan.", code: "BOOK_NOT_FOUND" } },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        error: {
          message: "Gagal menjalankan pemrosesan AI untuk buku ini.",
          code: "INDEXING_FAILED",
        },
      },
      { status: 500 }
    )
  }
}
