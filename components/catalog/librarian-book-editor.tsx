"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, RefreshCw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { BookForm, type BookFormValues } from "@/components/catalog/book-form"
import type { CategoryItem } from "@/components/catalog/categories-manager"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import {
  IndexStatusBadge,
  type IndexingStatus,
} from "@/components/shared/index-status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export interface EditableBookDetail {
  id: string
  isbn: string | null
  title: string
  author: string
  category_id: number
  synopsis: string
  indexing_status: IndexingStatus
  indexing_error: string | null
  file_format: string | null
  file_size_mb: number | null
}

export function LibrarianBookEditor({
  book,
  categories,
}: {
  book: EditableBookDetail
  categories: CategoryItem[]
}) {
  const router = useRouter()
  const [status, setStatus] = useState<IndexingStatus>(book.indexing_status)
  const [indexError, setIndexError] = useState<string | null>(
    book.indexing_error
  )
  const [isSaving, setIsSaving] = useState(false)
  const [isReindexing, setIsReindexing] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleSave(values: BookFormValues) {
    setIsSaving(true)
    try {
      const res = await fetch(`/api/v1/catalog/${book.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isbn: values.isbn || null,
          title: values.title,
          author: values.author,
          category_id: Number(values.category_id),
          synopsis: values.synopsis,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal menyimpan perubahan buku.")
        return
      }

      if (json.data?.book?.indexing_status) {
        setStatus(json.data.book.indexing_status)
      }
      setIndexError(json.data?.indexing?.error ?? null)
      toast.success("Metadata buku diperbarui dan pemrosesan AI disinkronkan.")
      router.refresh()
    } catch {
      toast.error("Terjadi gangguan jaringan saat menyimpan perubahan.")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleReindex() {
    setIsReindexing(true)
    setStatus("diproses")
    setIndexError(null)
    try {
      const res = await fetch(`/api/v1/catalog/${book.id}/index`, {
        method: "POST",
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal menjalankan pemrosesan AI.")
        return
      }

      setStatus(json.data.indexing_status)
      setIndexError(json.data.error ?? null)
      if (json.data.indexing_status === "gagal") {
        toast.error("Pemrosesan AI gagal. Periksa detail pesan kesalahan.")
      } else {
        toast.success("Pemrosesan AI selesai.")
      }
    } catch {
      toast.error("Terjadi gangguan jaringan saat memproses ulang.")
    } finally {
      setIsReindexing(false)
    }
  }

  async function handleDelete() {
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/v1/catalog/${book.id}`, {
        method: "DELETE",
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal menghapus buku.")
        return
      }

      toast.success(`Buku "${book.title}" telah dihapus dari katalog.`)
      router.push("/pustakawan/koleksi")
      router.refresh()
    } catch {
      toast.error("Terjadi gangguan jaringan saat menghapus buku.")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/pustakawan/koleksi"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke Koleksi
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-text-primary">
          Ubah Buku
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          <Card className="border border-border bg-base shadow-none">
            <CardHeader>
              <CardTitle className="text-base font-bold text-text-primary">
                Status Pemrosesan AI
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <IndexStatusBadge status={status} />
                {book.file_format && (
                  <span className="text-xs font-medium uppercase text-text-secondary">
                    {book.file_format} · {book.file_size_mb ?? "-"} MB
                  </span>
                )}
              </div>

              {indexError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-status-danger-bg p-3 text-xs text-status-danger-text"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{indexError}</span>
                </div>
              )}

              <Button
                type="button"
                variant="outline"
                disabled={isReindexing || isSaving}
                onClick={() => void handleReindex()}
              >
                <RefreshCw
                  className={isReindexing ? "animate-spin" : undefined}
                  data-icon="inline-start"
                  aria-hidden="true"
                />
                {isReindexing ? "Memproses Ulang..." : "Proses Ulang"}
              </Button>
            </CardContent>
          </Card>

          <Card className="border border-border bg-base shadow-none">
            <CardHeader>
              <CardTitle className="text-base font-bold text-text-primary">
                Hapus Buku
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-xs leading-relaxed text-text-secondary">
                Penghapusan akan ditolak jika buku ini masih memiliki pinjaman
                aktif.
              </p>
              <Button
                type="button"
                variant="destructive"
                disabled={isSaving || isReindexing}
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 data-icon="inline-start" aria-hidden="true" />
                Hapus Buku
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="border border-border bg-base shadow-none lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-base font-bold text-text-primary">
              Metadata Buku
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BookForm
              categories={categories}
              defaultValues={{
                title: book.title,
                author: book.author,
                category_id: String(book.category_id),
                isbn: book.isbn ?? "",
                synopsis: book.synopsis,
              }}
              submitLabel="Simpan Perubahan"
              isSubmitting={isSaving}
              disabled={isReindexing}
              onSubmit={handleSave}
            />
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteDialogOpen(false)
        }}
        title="Konfirmasi Hapus Buku"
        description={`Apakah Anda yakin ingin menghapus buku "${book.title}" dari katalog? Berkas e-book dan indeks pencarian buku ini akan dihapus.`}
        confirmLabel="Hapus Buku"
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
