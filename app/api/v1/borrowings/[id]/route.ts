import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { mapBorrowingSqlError } from "@/lib/borrowing/rules"
import { createClient } from "@/lib/supabase/server"
import {
  borrowingIdParamSchema,
  updateBorrowingSchema,
} from "@/lib/validations/borrowing"

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireRole(["anggota"])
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

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: { message: "Format JSON tidak valid.", code: "INVALID_JSON" } },
      { status: 400 }
    )
  }

  const parsed = updateBorrowingSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: "Aksi peminjaman tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("update_borrowing", {
    p_id: idCheck.data,
    p_action: parsed.data.action,
  })

  if (error) {
    const mapped = mapBorrowingSqlError(error.message)
    return NextResponse.json(
      { error: { message: mapped.message, code: mapped.code } },
      { status: mapped.status }
    )
  }

  return NextResponse.json({ data: { borrowing: data } })
}
