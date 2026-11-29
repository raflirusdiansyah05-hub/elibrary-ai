import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { bookIdParamSchema } from "@/lib/validations/catalog"
import type { IndexingStatus } from "@/components/shared/index-status-badge"
import { LibrarianBookEditor } from "@/components/catalog/librarian-book-editor"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Ubah Buku",
}

async function EditBookContent({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "pustakawan") redirect(getRoleHomePath(user.role))

  const { id } = await params
  const idCheck = bookIdParamSchema.safeParse(id)
  if (!idCheck.success) notFound()

  const supabase = await createClient()
  const [{ data: book }, { data: categories }] = await Promise.all([
    supabase
      .from("books")
      .select(
        "id, isbn, title, author, category_id, synopsis, indexing_status, indexing_error, book_files(file_format, file_size_mb)"
      )
      .eq("id", idCheck.data)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase
      .from("categories")
      .select("id, category_name")
      .order("category_name", { ascending: true }),
  ])

  if (!book) notFound()

  const file = (
    book.book_files as Array<{
      file_format: string
      file_size_mb: number
    }> | null
  )?.[0]

  return (
    <LibrarianBookEditor
      book={{
        id: book.id,
        isbn: book.isbn,
        title: book.title,
        author: book.author,
        category_id: book.category_id,
        synopsis: book.synopsis,
        indexing_status: book.indexing_status as IndexingStatus,
        indexing_error: book.indexing_error,
        file_format: file?.file_format ?? null,
        file_size_mb: file?.file_size_mb ?? null,
      }}
      categories={categories ?? []}
    />
  )
}

export default function PustakawanEditBookPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <EditBookContent params={params} />
    </Suspense>
  )
}
