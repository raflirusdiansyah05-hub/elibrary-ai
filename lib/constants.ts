export const USER_ROLES = ["anggota", "pustakawan", "administrator"] as const

export type UserRole = (typeof USER_ROLES)[number]

export const ROLE_IDS: Record<UserRole, number> = {
  anggota: 1,
  pustakawan: 2,
  administrator: 3,
}

export const ROLE_LABELS: Record<UserRole, string> = {
  anggota: "Anggota",
  pustakawan: "Pustakawan",
  administrator: "Administrator",
}

export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  anggota: "/beranda",
  pustakawan: "/pustakawan/koleksi",
  administrator: "/admin/pengguna",
}

export const DEFAULT_PAGE_SIZE = 20
export const MAX_CATALOG_PAGE_SIZE = 24
