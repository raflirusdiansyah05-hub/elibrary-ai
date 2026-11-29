import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { CatalogBrowser } from "@/components/catalog/catalog-browser"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Katalog Buku",
}

async function KatalogContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const supabase = await createClient()
  const { data: categories } = await supabase
    .from("categories")
    .select("id, category_name")
    .order("category_name", { ascending: true })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Katalog Buku</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Jelajahi seluruh koleksi e-book berdasarkan kategori, judul, atau
          nama penulis.
        </p>
      </div>

      <CatalogBrowser categories={categories ?? []} />
    </div>
  )
}

export default function KatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <KatalogContent />
    </Suspense>
  )
}
