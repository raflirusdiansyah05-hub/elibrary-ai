import { NextResponse, type NextRequest } from "next/server"
import { isValidUserRole, requireRole } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { adminUsersQuerySchema } from "@/lib/validations/admin"

function escapeLikePattern(input: string): string {
  return input.replace(/[%_,()]/g, " ").trim()
}

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireRole(["administrator"])
  if (errorResponse) return errorResponse

  const parsed = adminUsersQuerySchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
    page: request.nextUrl.searchParams.get("page") ?? 1,
    page_size: request.nextUrl.searchParams.get("page_size") ?? 20,
  })

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: "Parameter pencarian pengguna tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const { q, page, page_size } = parsed.data
  const from = (page - 1) * page_size
  const to = from + page_size - 1

  const supabase = await createClient()
  let query = supabase
    .from("users")
    .select("id, email, full_name, created_at, roles(role_name)", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, to)

  const sanitizedQ = escapeLikePattern(q)
  if (sanitizedQ.length > 0) {
    query = query.or(
      `full_name.ilike.%${sanitizedQ}%,email.ilike.%${sanitizedQ}%`
    )
  }

  const { data, count, error } = await query

  if (error) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal memuat daftar pengguna.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  const users = (data ?? []).map((row) => {
    const roleRelation = row.roles as { role_name?: string } | null
    const roleName = isValidUserRole(roleRelation?.role_name)
      ? roleRelation.role_name
      : "anggota"

    return {
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      role_name: roleName,
      created_at: row.created_at,
    }
  })

  const totalItems = count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / page_size))

  return NextResponse.json({
    data: {
      users,
      pagination: {
        page,
        page_size,
        total_items: totalItems,
        total_pages: totalPages,
      },
    },
  })
}
