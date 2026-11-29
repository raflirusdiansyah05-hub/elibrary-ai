import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { LibrarianCollectionManager } from "@/components/catalog/librarian-collection-manager"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Koleksi Pustakawan",
}

async function KoleksiContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "pustakawan") redirect(getRoleHomePath(user.role))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Manajemen Koleksi
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Unggah e-book, pantau status pemrosesan AI, dan kelola metadata
          koleksi perpustakaan.
        </p>
      </div>

      <LibrarianCollectionManager />
    </div>
  )
}

export default function PustakawanKoleksiPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
      <KoleksiContent />
    </Suspense>
  )
}
