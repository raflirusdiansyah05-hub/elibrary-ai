// Sinkronkan dengan fungsi SQL di supabase/migrations/0006_borrowing_functions.sql.
export const MAX_ACTIVE_BORROWINGS = 3
export const LOAN_DURATION_DAYS = 7
export const MAX_EXTENSIONS = 1
export const SIGNED_URL_TTL_SECONDS = 300

export type BorrowingStatus = "dipinjam" | "dikembalikan" | "kedaluwarsa"

export interface MappedBorrowingError {
  status: number
  code: string
  message: string
}

/**
 * Memetakan kode exception dari fungsi SQL borrow_book / update_borrowing
 * ke HTTP status code dan pesan Bahasa Indonesia yang jelas.
 */
export function mapBorrowingSqlError(rawMessage: string): MappedBorrowingError {
  const upper = rawMessage.toUpperCase()

  if (upper.includes("FORBIDDEN")) {
    return {
      status: 403,
      code: "FORBIDDEN",
      message: "Hanya Anggota yang dapat meminjam e-book.",
    }
  }
  if (upper.includes("BOOK_NOT_FOUND")) {
    return {
      status: 404,
      code: "BOOK_NOT_FOUND",
      message: "Buku tidak ditemukan di katalog.",
    }
  }
  if (upper.includes("NOT_FOUND")) {
    return {
      status: 404,
      code: "BORROWING_NOT_FOUND",
      message: "Data pinjaman tidak ditemukan.",
    }
  }
  if (upper.includes("ALREADY_BORROWED")) {
    return {
      status: 409,
      code: "ALREADY_BORROWED",
      message: "Anda sedang meminjam buku ini. Buka halaman Pinjaman untuk membacanya.",
    }
  }
  if (upper.includes("LIMIT_REACHED")) {
    return {
      status: 409,
      code: "LIMIT_REACHED",
      message:
        "Batas 3 pinjaman aktif tercapai. Kembalikan satu buku untuk meminjam lagi.",
    }
  }
  if (upper.includes("EXTENSION_LIMIT")) {
    return {
      status: 409,
      code: "EXTENSION_LIMIT",
      message: "Pinjaman ini sudah diperpanjang 1 kali dan tidak dapat diperpanjang lagi.",
    }
  }
  if (upper.includes("NOT_ACTIVE")) {
    return {
      status: 409,
      code: "NOT_ACTIVE",
      message: "Pinjaman sudah berakhir atau telah dikembalikan.",
    }
  }
  if (upper.includes("INVALID_ACTION")) {
    return {
      status: 400,
      code: "INVALID_ACTION",
      message: "Aksi peminjaman tidak dikenali.",
    }
  }

  return {
    status: 500,
    code: "DATABASE_ERROR",
    message: "Terjadi kesalahan saat memproses peminjaman.",
  }
}

export interface RemainingDaysInfo {
  remainingDays: number
  isExpired: boolean
  isExpiringSoon: boolean
}

/**
 * Menghitung sisa hari peminjaman secara deterministik terhadap waktu referensi.
 */
export function calculateRemainingDays(
  dueDateIso: string,
  now = new Date()
): RemainingDaysInfo {
  const dueMs = new Date(dueDateIso).getTime()
  const diffMs = dueMs - now.getTime()

  if (Number.isNaN(dueMs) || diffMs <= 0) {
    return { remainingDays: 0, isExpired: true, isExpiringSoon: false }
  }

  const remainingDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return {
    remainingDays,
    isExpired: false,
    isExpiringSoon: remainingDays <= 2,
  }
}

/**
 * Memeriksa apakah pinjaman masih valid untuk diakses oleh pembaca e-book.
 */
export function isBorrowingReadable(
  borrowing: { user_id: string; status: string; due_date: string },
  userId: string,
  now = new Date()
): boolean {
  if (borrowing.user_id !== userId) return false
  if (borrowing.status !== "dipinjam") return false
  return new Date(borrowing.due_date).getTime() > now.getTime()
}
