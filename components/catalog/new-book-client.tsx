"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { BookForm, type BookFormValues } from "@/components/catalog/book-form"
import type { CategoryItem } from "@/components/catalog/categories-manager"
import {
  FileUploader,
  type UploadedBookFile,
} from "@/components/catalog/file-uploader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function NewBookClient({ categories }: { categories: CategoryItem[] }) {
  const router = useRouter()
  const [uploadedFile, setUploadedFile] = useState<UploadedBookFile | null>(
    null
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [statusNote, setStatusNote] = useState<string | null>(null)

  async function handleSubmit(values: BookFormValues) {
    if (!uploadedFile) {
      toast.error("Unggah berkas PDF atau EPUB terlebih dahulu.")
      return
    }

    setIsSubmitting(true)
    setStatusNote("Menyimpan metadata buku...")

    try {
      const uploadRes = await fetch("/api/v1/catalog/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isbn: values.isbn || null,
          title: values.title,
          author: values.author,
          category_id: Number(values.category_id),
          synopsis: values.synopsis,
          file_path: uploadedFile.file_path,
          file_format: uploadedFile.file_format,
          file_size_mb: uploadedFile.file_size_mb,
        }),
      })
      const uploadJson = await uploadRes.json()

      if (!uploadRes.ok) {
        toast.error(uploadJson?.error?.message ?? "Gagal menyimpan buku.")
        setIsSubmitting(false)
        setStatusNote(null)
        return
      }

      const bookId: string = uploadJson.data.book.id
      setStatusNote("Menjalankan pemrosesan AI untuk pencarian semantik...")

      const indexRes = await fetch(`/api/v1/catalog/${bookId}/index`, {
        method: "POST",
      })
      const indexJson = await indexRes.json()

      if (indexRes.ok && indexJson?.data?.indexing_status !== "gagal") {
        toast.success("Buku berhasil disimpan dan siap dicari.")
      } else {
        toast.warning(
          "Buku tersimpan, namun pemrosesan AI gagal. Anda dapat mengulanginya di halaman detail koleksi."
        )
      }

      router.push(`/pustakawan/koleksi/${bookId}`)
      router.refresh()
    } catch {
      toast.error("Terjadi gangguan jaringan saat menyimpan buku.")
      setIsSubmitting(false)
      setStatusNote(null)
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
          Tambah Buku Baru
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Unggah berkas PDF atau EPUB beserta metadata. Pemrosesan AI akan
          berjalan otomatis setelah buku disimpan.
        </p>
      </div>

      {statusNote && (
        <div
          role="status"
          className="rounded-lg bg-status-info-bg p-3 text-sm font-medium text-status-info-text"
        >
          {statusNote}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="border border-border bg-base shadow-none lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base font-bold text-text-primary">
              1. Berkas E-Book
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FileUploader
              value={uploadedFile}
              onUploaded={setUploadedFile}
              disabled={isSubmitting}
            />
          </CardContent>
        </Card>

        <Card className="border border-border bg-base shadow-none lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base font-bold text-text-primary">
              2. Metadata Buku
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BookForm
              categories={categories}
              submitLabel="Simpan Buku"
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
