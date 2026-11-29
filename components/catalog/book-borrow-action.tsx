"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookOpen, BookPlus, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

interface BookBorrowActionProps {
  bookId: string
  bookTitle: string
  activeBorrowingId: string | null
}

export function BookBorrowAction({
  bookId,
  bookTitle,
  activeBorrowingId,
}: BookBorrowActionProps) {
  const router = useRouter()
  const [borrowingId, setBorrowingId] = useState<string | null>(
    activeBorrowingId
  )
  const [isBorrowing, setIsBorrowing] = useState(false)

  async function handleBorrow() {
    setIsBorrowing(true)
    try {
      const res = await fetch("/api/v1/borrowings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ book_id: bookId }),
      })
      const json = await res.json()

      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal meminjam buku.")
        return
      }

      const newId: string = json.data.borrowing.id
      setBorrowingId(newId)
      toast.success(`"${bookTitle}" berhasil dipinjam selama 7 hari.`)
      router.refresh()
    } catch {
      toast.error("Terjadi gangguan jaringan saat meminjam buku.")
    } finally {
      setIsBorrowing(false)
    }
  }

  if (borrowingId) {
    return (
      <Button
        size="lg"
        className="w-full"
        nativeButton={false}
        render={
          <Link href={`/baca/${borrowingId}`}>
            <BookOpen data-icon="inline-start" aria-hidden="true" />
            Baca Sekarang
          </Link>
        }
      />
    )
  }

  return (
    <Button
      type="button"
      size="lg"
      className="w-full"
      disabled={isBorrowing}
      onClick={() => void handleBorrow()}
    >
      {isBorrowing ? (
        <>
          <Loader2
            className="animate-spin"
            data-icon="inline-start"
            aria-hidden="true"
          />
          Meminjam...
        </>
      ) : (
        <>
          <BookPlus data-icon="inline-start" aria-hidden="true" />
          Pinjam E-Book
        </>
      )}
    </Button>
  )
}
