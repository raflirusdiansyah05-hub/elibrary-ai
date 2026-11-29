"use client"

import { useState } from "react"
import Link from "next/link"
import {
  BookMarked,
  BookOpen,
  CalendarPlus,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  MAX_EXTENSIONS,
  type BorrowingStatus,
} from "@/lib/borrowing/rules"
import { BookCover } from "@/components/shared/book-cover"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { LoanBadge } from "@/components/shared/loan-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export interface LoanItem {
  id: string
  book_id: string
  borrow_date: string
  due_date: string
  return_date: string | null
  extension_count: number
  status: BorrowingStatus
  book: {
    id: string
    title: string
    author: string
    category_name: string
    file_format: string | null
  } | null
}

function formatDateId(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function LoansManager({
  initialActive,
  initialHistory,
}: {
  initialActive: LoanItem[]
  initialHistory: LoanItem[]
}) {
  const [tab, setTab] = useState<"aktif" | "riwayat">("aktif")
  const [activeLoans, setActiveLoans] = useState<LoanItem[]>(initialActive)
  const [historyLoans, setHistoryLoans] = useState<LoanItem[]>(initialHistory)
  const [extendingId, setExtendingId] = useState<string | null>(null)
  const [returningLoan, setReturningLoan] = useState<LoanItem | null>(null)
  const [isReturning, setIsReturning] = useState(false)

  async function handleExtend(loan: LoanItem) {
    setExtendingId(loan.id)
    try {
      const res = await fetch(`/api/v1/borrowings/${loan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "extend" }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal memperpanjang pinjaman.")
        return
      }

      const updated = json.data.borrowing as {
        due_date: string
        extension_count: number
      }
      setActiveLoans((prev) =>
        prev.map((item) =>
          item.id === loan.id
            ? {
                ...item,
                due_date: updated.due_date,
                extension_count: updated.extension_count,
              }
            : item
        )
      )
      toast.success(
        `Masa pinjam "${loan.book?.title ?? "buku"}" diperpanjang 7 hari.`
      )
    } catch {
      toast.error("Terjadi gangguan jaringan saat memperpanjang pinjaman.")
    } finally {
      setExtendingId(null)
    }
  }

  async function handleReturn() {
    if (!returningLoan) return
    setIsReturning(true)
    try {
      const res = await fetch(`/api/v1/borrowings/${returningLoan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "return" }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal mengembalikan buku.")
        return
      }

      const returnedRow = json.data.borrowing as {
        return_date: string | null
        status: BorrowingStatus
      }
      const movedItem: LoanItem = {
        ...returningLoan,
        return_date: returnedRow.return_date,
        status: "dikembalikan",
      }
      setActiveLoans((prev) => prev.filter((item) => item.id !== returningLoan.id))
      setHistoryLoans((prev) => [movedItem, ...prev])
      toast.success(
        `"${returningLoan.book?.title ?? "Buku"}" berhasil dikembalikan.`
      )
      setReturningLoan(null)
    } catch {
      toast.error("Terjadi gangguan jaringan saat mengembalikan buku.")
    } finally {
      setIsReturning(false)
    }
  }

  const displayedList = tab === "aktif" ? activeLoans : historyLoans

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Filter daftar pinjaman"
        className="flex gap-2 border-b border-border pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "aktif"}
          onClick={() => setTab("aktif")}
          className={cn(
            "min-h-[44px] rounded-lg border px-4 text-sm font-medium transition-colors duration-150",
            tab === "aktif"
              ? "border-primary bg-primary-soft text-primary"
              : "border-border bg-base text-text-secondary hover:text-text-primary"
          )}
        >
          Aktif ({activeLoans.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "riwayat"}
          onClick={() => setTab("riwayat")}
          className={cn(
            "min-h-[44px] rounded-lg border px-4 text-sm font-medium transition-colors duration-150",
            tab === "riwayat"
              ? "border-primary bg-primary-soft text-primary"
              : "border-border bg-base text-text-secondary hover:text-text-primary"
          )}
        >
          Riwayat ({historyLoans.length})
        </button>
      </div>

      {displayedList.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title={
            tab === "aktif"
              ? "Belum ada pinjaman aktif"
              : "Belum ada riwayat pinjaman"
          }
          description={
            tab === "aktif"
              ? "Jelajahi katalog atau cari topik yang Anda butuhkan untuk meminjam e-book."
              : "Buku yang sudah Anda kembalikan atau melewati masa pinjam akan tercatat di sini."
          }
          ctaLabel={tab === "aktif" ? "Jelajahi Katalog" : undefined}
          ctaHref={tab === "aktif" ? "/katalog" : undefined}
        />
      ) : (
        <>
          {/* Mobile: kartu */}
          <div className="flex flex-col gap-3 md:hidden">
            {displayedList.map((loan) => (
              <Card
                key={loan.id}
                className="border border-border bg-base shadow-none"
              >
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex gap-3">
                    <div className="w-16 shrink-0">
                      <BookCover
                        title={loan.book?.title ?? "Buku"}
                        author={loan.book?.author ?? "-"}
                        size="sm"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <Link
                        href={`/buku/${loan.book_id}`}
                        className="line-clamp-2 font-bold text-text-primary hover:text-primary"
                      >
                        {loan.book?.title ?? "Buku"}
                      </Link>
                      <p className="truncate text-sm text-text-secondary">
                        {loan.book?.author ?? "-"}
                      </p>
                      <div className="pt-1">
                        <LoanBadge status={loan.status} dueDate={loan.due_date} />
                      </div>
                      <p className="text-xs text-text-secondary">
                        Jatuh tempo: {formatDateId(loan.due_date)}
                      </p>
                    </div>
                  </div>

                  {tab === "aktif" && (
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
                      <Button
                        size="sm"
                        className="min-h-[44px]"
                        nativeButton={false}
                        render={
                          <Link href={`/baca/${loan.id}`}>
                            <BookOpen
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            Baca
                          </Link>
                        }
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-[44px]"
                        disabled={
                          loan.extension_count >= MAX_EXTENSIONS ||
                          extendingId === loan.id
                        }
                        onClick={() => void handleExtend(loan)}
                      >
                        <CalendarPlus
                          data-icon="inline-start"
                          aria-hidden="true"
                        />
                        {extendingId === loan.id
                          ? "Memproses..."
                          : loan.extension_count >= MAX_EXTENSIONS
                            ? "Sudah Diperpanjang"
                            : "Perpanjang"}
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="min-h-[44px]"
                        onClick={() => setReturningLoan(loan)}
                      >
                        <RotateCcw
                          data-icon="inline-start"
                          aria-hidden="true"
                        />
                        Kembalikan
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop: tabel */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-base md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Penulis</TableHead>
                  <TableHead>Jatuh Tempo</TableHead>
                  <TableHead>Status</TableHead>
                  {tab === "aktif" && (
                    <TableHead className="text-right">Aksi</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedList.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell className="max-w-xs font-medium text-text-primary">
                      <Link
                        href={`/buku/${loan.book_id}`}
                        className="line-clamp-2 hover:text-primary hover:underline"
                      >
                        {loan.book?.title ?? "Buku"}
                      </Link>
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {loan.book?.author ?? "-"}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {formatDateId(loan.due_date)}
                    </TableCell>
                    <TableCell>
                      <LoanBadge status={loan.status} dueDate={loan.due_date} />
                    </TableCell>
                    {tab === "aktif" && (
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            className="min-h-[44px]"
                            nativeButton={false}
                            render={
                              <Link href={`/baca/${loan.id}`}>
                                <BookOpen
                                  data-icon="inline-start"
                                  aria-hidden="true"
                                />
                                Baca
                              </Link>
                            }
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="min-h-[44px]"
                            disabled={
                              loan.extension_count >= MAX_EXTENSIONS ||
                              extendingId === loan.id
                            }
                            onClick={() => void handleExtend(loan)}
                          >
                            <CalendarPlus
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            {extendingId === loan.id
                              ? "Memproses..."
                              : loan.extension_count >= MAX_EXTENSIONS
                                ? "Sudah Diperpanjang"
                                : "Perpanjang"}
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="min-h-[44px]"
                            onClick={() => setReturningLoan(loan)}
                          >
                            <RotateCcw
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            Kembalikan
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={returningLoan !== null}
        onOpenChange={(open) => {
          if (!open && !isReturning) setReturningLoan(null)
        }}
        title="Konfirmasi Pengembalian"
        description={
          returningLoan
            ? `Apakah Anda yakin ingin mengembalikan buku "${returningLoan.book?.title ?? "ini"}" sekarang? Akses baca untuk pinjaman ini akan berakhir.`
            : ""
        }
        confirmLabel="Kembalikan Buku"
        variant="destructive"
        isLoading={isReturning}
        onConfirm={() => void handleReturn()}
      />
    </div>
  )
}
