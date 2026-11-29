import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { canAccessPath, getRoleHomePath, isValidUserRole } from "@/lib/auth/require-role"
import type { Database } from "@/types/database"

const PROTECTED_PREFIXES = [
  "/beranda",
  "/cari",
  "/katalog",
  "/buku",
  "/pinjaman",
  "/baca",
  "/profil",
  "/pustakawan",
  "/admin",
]

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Wajib memakai getUser() agar sesi tervalidasi dengan server Supabase Auth.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  if (!user && isProtectedPath(pathname)) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = "/login"
    loginUrl.search = ""
    return NextResponse.redirect(loginUrl)
  }

  if (user && (pathname === "/login" || isProtectedPath(pathname))) {
    const { data: profile } = await supabase
      .from("users")
      .select("roles(role_name)")
      .eq("id", user.id)
      .single()

    const roleRelation = profile?.roles as { role_name?: string } | null
    const roleName = roleRelation?.role_name

    if (isValidUserRole(roleName)) {
      if (pathname === "/login") {
        const homeUrl = request.nextUrl.clone()
        homeUrl.pathname = getRoleHomePath(roleName)
        homeUrl.search = ""
        return NextResponse.redirect(homeUrl)
      }

      if (isProtectedPath(pathname) && !canAccessPath(roleName, pathname)) {
        const homeUrl = request.nextUrl.clone()
        homeUrl.pathname = getRoleHomePath(roleName)
        homeUrl.search = ""
        return NextResponse.redirect(homeUrl)
      }
    }
  }

  return supabaseResponse
}
