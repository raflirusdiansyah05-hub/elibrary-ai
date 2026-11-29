import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Beranda",
}

async function BerandaContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "anggota") redirect(getRoleHomePath(user.role))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Selamat datang, {user.full_name}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Pencarian semantik, pinjaman aktif, dan rekomendasi bacaan Anda akan
          ditampilkan di sini pada Fase 4.
        </p>
      </div>
      <Card className="border border-border bg-base shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-bold text-text-primary">
            Status Pengembangan
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-text-secondary">
          Autentikasi SSO dan kontrol akses peran (Fase 2) telah aktif. Fitur
          pencarian dan katalog akan dibangun pada fase berikutnya.
        </CardContent>
      </Card>
    </div>
  )
}

export default function BerandaPage() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" />}>
      <BerandaContent />
    </Suspense>
  )
}
