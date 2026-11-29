import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { categoryIdSchema, categorySchema } from "@/lib/validations/catalog"

export async function GET() {
  const { errorResponse } = await requireRole([
    "anggota",
    "pustakawan",
    "administrator",
  ])
  if (errorResponse) return errorResponse

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .select("id, category_name")
    .order("category_name", { ascending: true })

  if (error) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal memuat daftar kategori.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { categories: data ?? [] } })
}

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

  const parsed = categorySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: parsed.error.issues[0]?.message ?? "Nama kategori tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .insert({ category_name: parsed.data.category_name })
    .select("id, category_name")
    .single()

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        {
          error: {
            message: "Kategori dengan nama tersebut sudah ada.",
            code: "DUPLICATE_CATEGORY",
          },
        },
        { status: 409 }
      )
    }
    return NextResponse.json(
      {
        error: {
          message: "Gagal menambahkan kategori.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { category: data } }, { status: 201 })
}

export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireRole(["pustakawan"])
  if (errorResponse) return errorResponse

  const idCheck = categoryIdSchema.safeParse(
    request.nextUrl.searchParams.get("id")
  )
  if (!idCheck.success) {
    return NextResponse.json(
      { error: { message: "ID kategori tidak valid.", code: "INVALID_ID" } },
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

  const parsed = categorySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: parsed.error.issues[0]?.message ?? "Nama kategori tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .update({ category_name: parsed.data.category_name })
    .eq("id", idCheck.data)
    .select("id, category_name")
    .maybeSingle()

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        {
          error: {
            message: "Kategori dengan nama tersebut sudah ada.",
            code: "DUPLICATE_CATEGORY",
          },
        },
        { status: 409 }
      )
    }
    return NextResponse.json(
      {
        error: {
          message: "Gagal memperbarui kategori.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  if (!data) {
    return NextResponse.json(
      {
        error: {
          message: "Kategori tidak ditemukan.",
          code: "CATEGORY_NOT_FOUND",
        },
      },
      { status: 404 }
    )
  }

  return NextResponse.json({ data: { category: data } })
}

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireRole(["pustakawan"])
  if (errorResponse) return errorResponse

  const idCheck = categoryIdSchema.safeParse(
    request.nextUrl.searchParams.get("id")
  )
  if (!idCheck.success) {
    return NextResponse.json(
      { error: { message: "ID kategori tidak valid.", code: "INVALID_ID" } },
      { status: 400 }
    )
  }

  const supabase = await createClient()

  // Tolak hapus jika kategori masih dipakai oleh buku (aktif maupun riwayat pinjaman)
  const { count, error: countError } = await supabase
    .from("books")
    .select("id", { count: "exact", head: true })
    .eq("category_id", idCheck.data)

  if (countError) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal memeriksa keterkaitan kategori.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        error: {
          message:
            "Kategori tidak dapat dihapus karena masih digunakan oleh buku di katalog.",
          code: "CATEGORY_IN_USE",
        },
      },
      { status: 409 }
    )
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", idCheck.data)

  if (error) {
    return NextResponse.json(
      {
        error: {
          message: "Gagal menghapus kategori.",
          code: "DATABASE_ERROR",
        },
      },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { deleted_id: idCheck.data } })
}
