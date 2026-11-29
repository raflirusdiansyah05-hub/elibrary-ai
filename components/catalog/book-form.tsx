"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { CategoryItem } from "@/components/catalog/categories-manager"

const bookFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Judul buku minimal 2 karakter.")
    .max(255, "Judul buku maksimal 255 karakter."),
  author: z
    .string()
    .trim()
    .min(2, "Nama penulis minimal 2 karakter.")
    .max(255, "Nama penulis maksimal 255 karakter."),
  category_id: z.string().min(1, "Pilih kategori buku."),
  isbn: z
    .string()
    .trim()
    .max(20, "ISBN maksimal 20 karakter.")
    .optional(),
  synopsis: z
    .string()
    .trim()
    .min(10, "Sinopsis minimal 10 karakter.")
    .max(5000, "Sinopsis maksimal 5.000 karakter."),
})

export type BookFormValues = z.infer<typeof bookFormSchema>

interface BookFormProps {
  categories: CategoryItem[]
  defaultValues?: Partial<BookFormValues>
  submitLabel?: string
  isSubmitting?: boolean
  disabled?: boolean
  onSubmit: (values: BookFormValues) => Promise<void> | void
}

export function BookForm({
  categories,
  defaultValues,
  submitLabel = "Simpan Buku",
  isSubmitting = false,
  disabled = false,
  onSubmit,
}: BookFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      author: defaultValues?.author ?? "",
      category_id: defaultValues?.category_id ?? "",
      isbn: defaultValues?.isbn ?? "",
      synopsis: defaultValues?.synopsis ?? "",
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="book-title" className="text-sm font-medium text-text-primary">
          Judul Buku
        </label>
        <Input
          id="book-title"
          placeholder="Misal: Struktur Data dan Algoritma Dasar"
          aria-invalid={Boolean(errors.title)}
          disabled={isSubmitting || disabled}
          {...register("title")}
        />
        {errors.title && (
          <p className="text-xs text-status-danger-text">{errors.title.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="book-author" className="text-sm font-medium text-text-primary">
          Penulis
        </label>
        <Input
          id="book-author"
          placeholder="Misal: Dr. Ahmad Fauzi"
          aria-invalid={Boolean(errors.author)}
          disabled={isSubmitting || disabled}
          {...register("author")}
        />
        {errors.author && (
          <p className="text-xs text-status-danger-text">{errors.author.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="book-category" className="text-sm font-medium text-text-primary">
            Kategori
          </label>
          <select
            id="book-category"
            aria-invalid={Boolean(errors.category_id)}
            disabled={isSubmitting || disabled}
            className="min-h-[44px] w-full rounded-lg border border-border-input bg-base px-3 py-2 text-base text-text-primary outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60"
            {...register("category_id")}
          >
            <option value="">Pilih kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.category_name}
              </option>
            ))}
          </select>
          {errors.category_id && (
            <p className="text-xs text-status-danger-text">
              {errors.category_id.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="book-isbn" className="text-sm font-medium text-text-primary">
            ISBN (Opsional)
          </label>
          <Input
            id="book-isbn"
            placeholder="Misal: 978-602-1234-56-7"
            aria-invalid={Boolean(errors.isbn)}
            disabled={isSubmitting || disabled}
            {...register("isbn")}
          />
          {errors.isbn && (
            <p className="text-xs text-status-danger-text">{errors.isbn.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="book-synopsis" className="text-sm font-medium text-text-primary">
          Sinopsis
        </label>
        <textarea
          id="book-synopsis"
          rows={5}
          placeholder="Ringkasan isi buku dan topik utama yang dibahas..."
          aria-invalid={Boolean(errors.synopsis)}
          disabled={isSubmitting || disabled}
          className="w-full rounded-lg border border-border-input bg-base px-3 py-2 text-base leading-relaxed text-text-primary outline-none placeholder:text-text-secondary/80 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60"
          {...register("synopsis")}
        />
        {errors.synopsis && (
          <p className="text-xs text-status-danger-text">{errors.synopsis.message}</p>
        )}
      </div>

      <div className="pt-2">
        <Button type="submit" size="lg" disabled={isSubmitting || disabled}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" aria-hidden="true" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save data-icon="inline-start" aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
