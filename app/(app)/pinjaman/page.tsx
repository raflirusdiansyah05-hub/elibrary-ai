import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Pinjaman Saya",
}

async function PinjamanContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "anggota") redirect(getRoleHomePath(user.role))

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-text-primary">Pinjaman Saya</h1>
      <Card className="border border-border bg-base shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-bold text-text-primary">
            Segera Hadir di Fase 5
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-text-secondary">
          Daftar pinjaman aktif, perpanjangan, pengembalian, dan pembaca e-book
          akan tersedia pada Fase 5.
        </CardContent>
      </Card>
    </div>
  )
}

export default function PinjamanPage() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" />}>
      <PinjamanContent />
    </Suspense>
  )
}
