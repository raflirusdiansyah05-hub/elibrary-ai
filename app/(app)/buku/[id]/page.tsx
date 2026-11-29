import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { connection } from "next/server"
import { ArrowLeft, FileText, Settings2 } from "lucide-react"
import { getCurrentUser } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { bookIdParamSchema } from "@/lib/validations/catalog"
import { BookBorrowAction } from "@/components/catalog/book-borrow-action"
import { BookCover } from "@/components/shared/book-cover"
import {
  IndexStatusBadge,
  type IndexingStatus,
} from "@/components/shared/index-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Detail Buku",
}

async function BookDetailContent({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const { id } = await params
  const idCheck = bookIdParamSchema.safeParse(id)
  if (!idCheck.success) notFound()

  const supabase = await createClient()
  const { data: book } = await supabase
    .from("books")
    .select(
      "id, isbn, title, author, synopsis, indexing_status, categories(category_name), book_files(file_format, file_size_mb)"
    )
    .eq("id", idCheck.data)
    .is("deleted_at", null)
    .maybeSingle()

  if (!book) notFound()

  let activeBorrowingId: string | null = null
  if (user.role === "anggota") {
    const { data: borrowing } = await supabase
      .from("borrowings")
      .select("id")
      .eq("user_id", user.id)
      .eq("book_id", book.id)
      .eq("status", "dipinjam")
      .gt("due_date", new Date().toISOString())
      .maybeSingle()

    activeBorrowingId = borrowing?.id ?? null
  }

  const categoryName =
    (book.categories as { category_name?: string } | null)?.category_name ??
    "Umum"
  const fileInfo = (
    book.book_files as Array<{
      file_format: string
      file_size_mb: number
    }> | null
  )?.[0]

  return (
    <div className="flex flex-col gap-6 pb-20 md:pb-0">
      <div>
        <Link
          href="/katalog"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke Katalog
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="flex flex-col gap-4 md:col-span-4 lg:col-span-3">
          <div className="mx-auto w-48 md:w-full">
            <BookCover
              title={book.title}
              author={book.author}
              size="lg"
              className="w-full"
            />
          </div>

          <div className="hidden md:block">
            {user.role === "anggota" && (
              <BookBorrowAction
                bookId={book.id}
                bookTitle={book.title}
                activeBorrowingId={activeBorrowingId}
              />
            )}
            {user.role === "pustakawan" && (
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                nativeButton={false}
                render={
                  <Link href={`/pustakawan/koleksi/${book.id}`}>
                    <Settings2 data-icon="inline-start" aria-hidden="true" />
                    Kelola Buku
                  </Link>
                }
              />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-5 md:col-span-8 lg:col-span-9">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="bg-primary-soft text-primary"
              >
                {categoryName}
              </Badge>
              {fileInfo && (
                <Badge
                  variant="secondary"
                  className="bg-status-neutral-bg text-status-neutral-text uppercase"
                >
                  <FileText className="mr-1 size-3" aria-hidden="true" />
                  {fileInfo.file_format} · {fileInfo.file_size_mb} MB
                </Badge>
              )}
              {user.role === "pustakawan" && (
                <IndexStatusBadge
                  status={book.indexing_status as IndexingStatus}
                />
              )}
            </div>

            <h1 className="text-2xl font-bold leading-tight text-text-primary md:text-3xl">
              {book.title}
            </h1>
            <p className="text-base font-medium text-text-secondary">
              {book.author}
            </p>
            {book.isbn && (
              <p className="text-sm text-text-secondary">ISBN: {book.isbn}</p>
            )}
          </div>

          <div className="border-t border-border pt-5">
            <h2 className="text-base font-bold text-text-primary">Sinopsis</h2>
            <p className="mt-2 max-w-[65ch] whitespace-pre-line text-base leading-relaxed text-text-secondary">
              {book.synopsis}
            </p>
          </div>
        </div>
      </div>

      {(user.role === "anggota" || user.role === "pustakawan") && (
        <div className="fixed inset-x-0 bottom-14 z-20 border-t border-border bg-base p-3 md:hidden">
          {user.role === "anggota" ? (
            <BookBorrowAction
              bookId={book.id}
              bookTitle={book.title}
              activeBorrowingId={activeBorrowingId}
            />
          ) : (
            <Button
              variant="outline"
              size="lg"
              className="w-full"
              nativeButton={false}
              render={
                <Link href={`/pustakawan/koleksi/${book.id}`}>
                  <Settings2 data-icon="inline-start" aria-hidden="true" />
                  Kelola Buku
                </Link>
              }
            />
          )}
        </div>
      )}
    </div>
  )
}

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <BookDetailContent params={params} />
    </Suspense>
  )
}
