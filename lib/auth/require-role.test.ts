import { describe, expect, it } from "vitest"
import {
  canAccessPath,
  getRoleHomePath,
  isValidUserRole,
  requireRole,
  type AuthenticatedUser,
} from "@/lib/auth/require-role"

const ANGGOTA: AuthenticatedUser = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "mhs@gunadarma.ac.id",
  full_name: "Mahasiswa Uji",
  role: "anggota",
}

const PUSTAKAWAN: AuthenticatedUser = {
  id: "22222222-2222-4222-8222-222222222222",
  email: "pustakawan@gunadarma.ac.id",
  full_name: "Pustakawan Uji",
  role: "pustakawan",
}

const ADMIN: AuthenticatedUser = {
  id: "33333333-3333-4333-8333-333333333333",
  email: "admin@gunadarma.ac.id",
  full_name: "Admin Uji",
  role: "administrator",
}

describe("isValidUserRole & getRoleHomePath", () => {
  it("memvalidasi peran yang dikenali", () => {
    expect(isValidUserRole("anggota")).toBe(true)
    expect(isValidUserRole("pustakawan")).toBe(true)
    expect(isValidUserRole("administrator")).toBe(true)
    expect(isValidUserRole("superadmin")).toBe(false)
    expect(isValidUserRole(null)).toBe(false)
  })

  it("mengembalikan halaman awal sesuai peran", () => {
    expect(getRoleHomePath("anggota")).toBe("/beranda")
    expect(getRoleHomePath("pustakawan")).toBe("/pustakawan/koleksi")
    expect(getRoleHomePath("administrator")).toBe("/admin/pengguna")
  })
})

describe("canAccessPath (matriks akses techstack.md Bagian 4.2)", () => {
  it("mengizinkan halaman bersama untuk semua peran", () => {
    for (const role of ["anggota", "pustakawan", "administrator"] as const) {
      expect(canAccessPath(role, "/katalog")).toBe(true)
      expect(canAccessPath(role, "/buku/123")).toBe(true)
      expect(canAccessPath(role, "/profil")).toBe(true)
    }
  })

  it("membatasi /cari hanya untuk anggota dan administrator", () => {
    expect(canAccessPath("anggota", "/cari")).toBe(true)
    expect(canAccessPath("administrator", "/cari")).toBe(true)
    expect(canAccessPath("pustakawan", "/cari")).toBe(false)
  })

  it("membatasi /beranda, /pinjaman, dan /baca/* hanya untuk anggota", () => {
    expect(canAccessPath("anggota", "/beranda")).toBe(true)
    expect(canAccessPath("anggota", "/pinjaman")).toBe(true)
    expect(canAccessPath("anggota", "/baca/abc")).toBe(true)

    expect(canAccessPath("pustakawan", "/beranda")).toBe(false)
    expect(canAccessPath("administrator", "/pinjaman")).toBe(false)
    expect(canAccessPath("administrator", "/baca/abc")).toBe(false)
  })

  it("membatasi /pustakawan/* hanya untuk pustakawan", () => {
    expect(canAccessPath("pustakawan", "/pustakawan/koleksi")).toBe(true)
    expect(canAccessPath("pustakawan", "/pustakawan/kategori")).toBe(true)
    expect(canAccessPath("anggota", "/pustakawan/koleksi")).toBe(false)
    expect(canAccessPath("administrator", "/pustakawan/koleksi")).toBe(false)
  })

  it("membatasi /admin/* hanya untuk administrator", () => {
    expect(canAccessPath("administrator", "/admin/pengguna")).toBe(true)
    expect(canAccessPath("anggota", "/admin/pengguna")).toBe(false)
    expect(canAccessPath("pustakawan", "/admin/pengguna")).toBe(false)
  })
})

describe("requireRole", () => {
  it("mengembalikan 401 UNAUTHORIZED jika pengguna belum login", async () => {
    const result = await requireRole(["anggota"], async () => null)

    expect(result.user).toBeNull()
    expect(result.errorResponse?.status).toBe(401)
    const body = await result.errorResponse?.json()
    expect(body.error.code).toBe("UNAUTHORIZED")
  })

  it("mengembalikan 403 FORBIDDEN jika peran tidak diizinkan", async () => {
    const result = await requireRole(["pustakawan"], async () => ANGGOTA)

    expect(result.user).toBeNull()
    expect(result.errorResponse?.status).toBe(403)
    const body = await result.errorResponse?.json()
    expect(body.error.code).toBe("FORBIDDEN")
  })

  it("mengembalikan user jika peran termasuk dalam allowedRoles", async () => {
    const result1 = await requireRole(
      ["anggota", "administrator"],
      async () => ADMIN
    )
    expect(result1.errorResponse).toBeNull()
    expect(result1.user?.id).toBe(ADMIN.id)

    const result2 = await requireRole(["pustakawan"], async () => PUSTAKAWAN)
    expect(result2.errorResponse).toBeNull()
    expect(result2.user?.role).toBe("pustakawan")
  })
})
