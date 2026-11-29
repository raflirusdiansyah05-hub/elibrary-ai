import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { checkSearchRateLimit } from "@/lib/search/rate-limit"
import { runSemanticSearch } from "@/lib/search/semantic-search"
import { semanticSearchSchema } from "@/lib/validations/search"

export async function POST(request: NextRequest) {
  const { user, errorResponse } = await requireRole([
    "anggota",
    "administrator",
  ])
  if (errorResponse) return errorResponse

  const rateCheck = checkSearchRateLimit(user.id)
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: {
          message: `Terlalu banyak permintaan pencarian. Coba lagi dalam ${rateCheck.retryAfterSeconds} detik.`,
          code: "RATE_LIMIT_EXCEEDED",
        },
      },
      { status: 429 }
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

  const parsed = semanticSearchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message:
            parsed.error.issues[0]?.message ?? "Kueri pencarian tidak valid.",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 400 }
    )
  }

  const { query, category_id, limit } = parsed.data
  const searchResponse = await runSemanticSearch(query, {
    categoryId: category_id,
    limit,
  })

  return NextResponse.json({
    data: {
      mode: searchResponse.mode,
      results: searchResponse.results,
      duration_ms: searchResponse.duration_ms,
    },
  })
}
