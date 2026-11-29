import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { CategoriesManager } from "@/components/catalog/categories-manager"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Kelola Kategori",
}

async function KategoriContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "pustakawan") redirect(getRoleHomePath(user.role))

  const supabase = await createClient()
  const { data } = await supabase
    .from("categories")
    .select("id, category_name")
    .order("category_name", { ascending: true })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Kelola Kategori
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Tambah, ubah, atau hapus kategori literatur untuk pengelompokan
          katalog.
        </p>
      </div>

      <CategoriesManager initialCategories={data ?? []} />
    </div>
  )
}

export default function PustakawanKategoriPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
      <KategoriContent />
    </Suspense>
  )
}
