import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { createClient } from "@/lib/supabase/server"
import { NewBookClient } from "@/components/catalog/new-book-client"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Tambah Buku Baru",
}

async function NewBookContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "pustakawan") redirect(getRoleHomePath(user.role))

  const supabase = await createClient()
  const { data: categories } = await supabase
    .from("categories")
    .select("id, category_name")
    .order("category_name", { ascending: true })

  return <NewBookClient categories={categories ?? []} />
}

export default function PustakawanKoleksiBaruPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <NewBookContent />
    </Suspense>
  )
}
