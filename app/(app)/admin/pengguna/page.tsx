import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { UsersManager } from "@/components/admin/users-manager"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Manajemen Pengguna",
}

async function AdminPenggunaContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }
  if (user.role !== "administrator") {
    redirect(getRoleHomePath(user.role))
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Manajemen Pengguna
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Kelola daftar pengguna terdaftar dan atur peran akses (Anggota,
          Pustakawan, atau Administrator).
        </p>
      </div>

      <UsersManager currentUserId={user.id} />
    </div>
  )
}

export default function AdminPenggunaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <AdminPenggunaContent />
    </Suspense>
  )
}
