"use client"

import Link from "next/link"
import { BookOpen, BookPlus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

interface BookBorrowActionProps {
  bookTitle: string
  activeBorrowingId: string | null
}

export function BookBorrowAction({
  bookTitle,
  activeBorrowingId,
}: BookBorrowActionProps) {
  if (activeBorrowingId) {
    return (
      <Button
        size="lg"
        className="w-full"
        nativeButton={false}
        render={
          <Link href={`/baca/${activeBorrowingId}`}>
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
      onClick={() =>
        toast.info(
          `Fitur peminjaman untuk "${bookTitle}" akan diaktifkan pada Fase 5.`
        )
      }
    >
      <BookPlus data-icon="inline-start" aria-hidden="true" />
      Pinjam E-Book
    </Button>
  )
}
