import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/require-role"
import { getRecommendationsForUser } from "@/lib/recommendations/recommend-books"

export async function GET() {
  const { user, errorResponse } = await requireRole(["anggota"])
  if (errorResponse) return errorResponse

  const result = await getRecommendationsForUser(user.id, 8)
  return NextResponse.json({
    data: {
      basis: result.basis,
      books: result.books,
    },
  })
}
