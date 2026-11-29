import { cache } from "react"
import { NextResponse } from "next/server"
import {
  ROLE_HOME_PATHS,
  USER_ROLES,
  type UserRole,
} from "@/lib/constants"
import { createClient } from "@/lib/supabase/server"

export interface AuthenticatedUser {
  id: string
  email: string
  full_name: string
  role: UserRole
}

export type RequireRoleResult =
  | { user: AuthenticatedUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }

export function isValidUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLES.includes(value as UserRole)
}

export function getRoleHomePath(role: UserRole): string {
  return ROLE_HOME_PATHS[role]
}

/**
 * Menegakkan matriks akses halaman sesuai techstack.md Bagian 4.2.
 */
export function canAccessPath(role: UserRole, pathname: string): boolean {
  if (
    pathname === "/katalog" ||
    pathname.startsWith("/buku/") ||
    pathname === "/profil"
  ) {
    return true
  }

  if (pathname === "/cari") {
    return role === "anggota" || role === "administrator"
  }

  if (
    pathname === "/beranda" ||
    pathname === "/pinjaman" ||
    pathname.startsWith("/baca/")
  ) {
    return role === "anggota"
  }

  if (pathname === "/pustakawan" || pathname.startsWith("/pustakawan/")) {
    return role === "pustakawan"
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return role === "administrator"
  }

  return false
}

/**
 * Memverifikasi sesi lewat supabase.auth.getUser() (bukan getSession) dan mengambil
 * profil serta peran pengguna dari tabel public.users.
 * Dibungkus react cache() agar layout.tsx dan page.tsx berbagi hasil dalam satu request.
 */
export const getCurrentUser = cache(
  async (): Promise<AuthenticatedUser | null> => {
    const supabase = await createClient()
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !authUser) {
      return null
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id, email, full_name, roles(role_name)")
      .eq("id", authUser.id)
      .single()

    if (profileError || !profile) {
      return null
    }

    const roleRelation = profile.roles as { role_name?: string } | null
    const roleName = roleRelation?.role_name
    if (!isValidUserRole(roleName)) {
      return null
    }

    return {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: roleName,
    }
  }
)

/**
 * Memastikan request API berasal dari pengguna terautentikasi dengan salah satu peran
 * yang diizinkan. Mengembalikan 401 atau 403 dalam format { error: { message, code } }.
 */
export async function requireRole(
  allowedRoles: readonly UserRole[],
  getUserFn: () => Promise<AuthenticatedUser | null> = getCurrentUser
): Promise<RequireRoleResult> {
  const user = await getUserFn()

  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        {
          error: {
            message: "Silakan masuk terlebih dahulu untuk mengakses fitur ini.",
            code: "UNAUTHORIZED",
          },
        },
        { status: 401 }
      ),
    }
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        {
          error: {
            message: "Anda tidak memiliki hak akses untuk melakukan tindakan ini.",
            code: "FORBIDDEN",
          },
        },
        { status: 403 }
      ),
    }
  }

  return { user, errorResponse: null }
}
