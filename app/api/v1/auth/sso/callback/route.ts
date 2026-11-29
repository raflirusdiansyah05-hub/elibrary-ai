import { NextResponse, type NextRequest } from "next/server"
import { getRoleHomePath, isValidUserRole } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"

function buildLoginErrorRedirect(origin: string, errorCode: string) {
  const url = new URL("/login", origin)
  url.searchParams.set("error", errorCode)
  return NextResponse.redirect(url)
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get("code")
  const oauthError = searchParams.get("error")
  const oauthDescription = searchParams.get("error_description") ?? ""

  if (oauthError) {
    const isDomainRejected =
      oauthDescription.toLowerCase().includes("domain_not_allowed") ||
      oauthDescription.toLowerCase().includes("database error")
    return buildLoginErrorRedirect(
      origin,
      isDomainRejected ? "domain_not_allowed" : oauthError
    )
  }

  if (!code) {
    return buildLoginErrorRedirect(origin, "missing_code")
  }

  const supabase = await createClient()
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

  if (exchangeError) {
    const isDomainRejected =
      exchangeError.message.toLowerCase().includes("domain_not_allowed") ||
      exchangeError.message.toLowerCase().includes("database")
    return buildLoginErrorRedirect(
      origin,
      isDomainRejected ? "domain_not_allowed" : "auth_callback_failed"
    )
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return buildLoginErrorRedirect(origin, "unauthorized")
  }

  const { data: profile } = await supabase
    .from("users")
    .select("roles(role_name)")
    .eq("id", user.id)
    .single()

  const roleRelation = profile?.roles as { role_name?: string } | null
  const roleName = roleRelation?.role_name
  const targetPath = isValidUserRole(roleName)
    ? getRoleHomePath(roleName)
    : "/beranda"

  return NextResponse.redirect(new URL(targetPath, origin))
}
