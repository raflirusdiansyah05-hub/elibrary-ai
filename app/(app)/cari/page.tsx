import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { SearchClient } from "@/components/search/search-client"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Cari Buku",
}

async function CariContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "anggota" && user.role !== "administrator") {
    redirect(getRoleHomePath(user.role))
  }

  const [{ q }, supabase] = await Promise.all([searchParams, createClient()])
  const { data: categories } = await supabase
    .from("categories")
    .select("id, category_name")
    .order("category_name", { ascending: true })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Pencarian Semantik
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Jelaskan topik atau pertanyaan yang Anda cari dengan kalimat biasa.
        </p>
      </div>

      <SearchClient categories={categories ?? []} initialQuery={q ?? ""} />
    </div>
  )
}

export default function CariPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
      <CariContent searchParams={searchParams} />
    </Suspense>
  )
}
