import { z } from "zod"

export const semanticSearchSchema = z.object({
  query: z
    .string()
    .trim()
    .min(3, "Kueri pencarian minimal 3 karakter.")
    .max(300, "Kueri pencarian maksimal 300 karakter."),
  category_id: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(20).default(10),
})

export type SemanticSearchInput = z.infer<typeof semanticSearchSchema>
