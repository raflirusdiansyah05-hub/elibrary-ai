import { z } from "zod"
import { USER_ROLES } from "@/lib/constants"

export const adminUsersQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(50).default(20),
})

export const updateUserRoleSchema = z.object({
  role_name: z.enum(USER_ROLES),
})

export const uuidParamSchema = z.string().uuid("ID pengguna tidak valid.")
