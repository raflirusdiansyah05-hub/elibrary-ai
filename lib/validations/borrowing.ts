import { z } from "zod"

export const createBorrowingSchema = z.object({
  book_id: z.string().uuid("ID buku tidak valid."),
})

export const updateBorrowingSchema = z.object({
  action: z.enum(["extend", "return"]),
})

export const borrowingIdParamSchema = z
  .string()
  .uuid("ID pinjaman tidak valid.")
