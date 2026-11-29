import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import {
  calculateRemainingDays,
  type BorrowingStatus,
} from "@/lib/borrowing/rules"
import { createClient } from "@/lib/supabase/server"
import {
  LoansManager,
  type LoanItem,
} from "@/components/borrowing/loans-manager"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Pinjaman Saya",
}

async function PinjamanContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "anggota") redirect(getRoleHomePath(user.role))

  const supabase = await createClient()
  const { data } = await supabase
    .from("borrowings")
    .select(
      "id, book_id, borrow_date, due_date, return_date, extension_count, status, books(id, title, author, categories(category_name), book_files(file_format))"
    )
    .eq("user_id", user.id)
    .order("borrow_date", { ascending: false })

  const active: LoanItem[] = []
  const history: LoanItem[] = []

  for (const row of data ?? []) {
    const isOverdue =
      row.status === "dipinjam" && calculateRemainingDays(row.due_date).isExpired
    const effectiveStatus: BorrowingStatus = isOverdue
      ? "kedaluwarsa"
      : (row.status as BorrowingStatus)

    const book = row.books as {
      id: string
      title: string
      author: string
      categories: { category_name?: string } | null
      book_files: Array<{ file_format?: string }> | null
    } | null

    const item: LoanItem = {
      id: row.id,
      book_id: row.book_id,
      borrow_date: row.borrow_date,
      due_date: row.due_date,
      return_date: row.return_date,
      extension_count: row.extension_count,
      status: effectiveStatus,
      book: book
        ? {
            id: book.id,
            title: book.title,
            author: book.author,
            category_name: book.categories?.category_name ?? "Umum",
            file_format: book.book_files?.[0]?.file_format ?? null,
          }
        : null,
    }

    if (item.status === "dipinjam") {
      active.push(item)
    } else {
      history.push(item)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Pinjaman Saya</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Kelola e-book yang sedang dipinjam (maks. 3 aktif, durasi 7 hari) dan
          lihat riwayat bacaan Anda.
        </p>
      </div>

      <LoansManager initialActive={active} initialHistory={history} />
    </div>
  )
}

export default function PinjamanPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
      <PinjamanContent />
    </Suspense>
  )
}
