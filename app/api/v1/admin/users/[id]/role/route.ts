import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { ROLE_IDS } from "@/lib/constants"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  updateUserRoleSchema,
  uuidParamSchema,
} from "@/lib/validations/admin"

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireRole(["administrator"])
  if (errorResponse) return errorResponse

  const { id } = await context.params
  const idCheck = uuidParamSchema.safeParse(id)
  if (!idCheck.success) {
    return NextResponse.json(
      {
        error: {
          message: "ID pengguna tidak valid.",
          code: "INVALID_USER_ID",
        },
      },
      { status: 400 }
    )
  }

  if (idCheck.data === user.id) {
    return NextResponse.json(
      {
        error: {
          message: "Anda tidak dapat mengubah peran diri sendiri.",
          code: "SELF_ROLE_CHANGE_FORBIDDEN",
        },
      },
      { status: 409 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      {
        error: {
          message: "Format body permintaan tidak valid.",
          code: "INVALID_JSON",
        },
      },
      { status: 400 }
    )
  }

  const parsed = updateUserRoleSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: "Peran yang dipilih tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const targetRole = parsed.data.role_name
  const admin = createAdminClient()

  const { data: updated, error } = await admin
    .from("users")
    .update({ role_id: ROLE_IDS[targetRole] })
    .eq("id", idCheck.data)
    .select("id, email, full_name")
    .maybeSingle()

  if (error) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal memperbarui peran pengguna.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  if (!updated) {
    return NextResponse.json(
      {
        error: {
          message: "Pengguna tidak ditemukan.",
          code: "USER_NOT_FOUND",
        },
      },
      { status: 404 }
    )
  }

  return NextResponse.json({
    data: {
      id: updated.id,
      email: updated.email,
      full_name: updated.full_name,
      role_name: targetRole,
    },
  })
}
