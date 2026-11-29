import { z } from "zod"
import { MAX_CATALOG_PAGE_SIZE } from "@/lib/constants"

export const FILE_PATH_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|epub)$/i

export const categorySchema = z.object({
  category_name: z
    .string()
    .trim()
    .min(2, "Nama kategori minimal 2 karakter.")
    .max(100, "Nama kategori maksimal 100 karakter."),
})

export const categoryIdSchema = z.coerce
  .number()
  .int("ID kategori harus berupa bilangan bulat.")
  .positive("ID kategori tidak valid.")

export const uploadBookSchema = z.object({
  isbn: z
    .string()
    .trim()
    .max(20, "ISBN maksimal 20 karakter.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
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
  category_id: z.coerce
    .number()
    .int()
    .positive("Pilih kategori buku."),
  synopsis: z
    .string()
    .trim()
    .min(10, "Sinopsis minimal 10 karakter.")
    .max(5000, "Sinopsis maksimal 5.000 karakter."),
  file_path: z
    .string()
    .trim()
    .regex(FILE_PATH_REGEX, "Format path berkas tidak valid."),
  file_format: z.enum(["pdf", "epub"]),
  file_size_mb: z
    .number()
    .positive("Ukuran berkas harus lebih dari 0 MB.")
    .max(20, "Ukuran berkas maksimal 20 MB."),
})

export const updateBookSchema = z
  .object({
    isbn: z
      .string()
      .trim()
      .max(20, "ISBN maksimal 20 karakter.")
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
    title: z
      .string()
      .trim()
      .min(2, "Judul buku minimal 2 karakter.")
      .max(255, "Judul buku maksimal 255 karakter.")
      .optional(),
    author: z
      .string()
      .trim()
      .min(2, "Nama penulis minimal 2 karakter.")
      .max(255, "Nama penulis maksimal 255 karakter.")
      .optional(),
    category_id: z.coerce.number().int().positive().optional(),
    synopsis: z
      .string()
      .trim()
      .min(10, "Sinopsis minimal 10 karakter.")
      .max(5000, "Sinopsis maksimal 5.000 karakter.")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Minimal satu field metadata harus diisi.",
  })

export const booksQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  category_id: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_CATALOG_PAGE_SIZE)
    .default(12),
})

export const bookIdParamSchema = z.string().uuid("ID buku tidak valid.")
