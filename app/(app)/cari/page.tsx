import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Cari Buku",
}

export default async function CariPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "anggota" && user.role !== "administrator") {
    redirect(getRoleHomePath(user.role))
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-text-primary">Pencarian Semantik</h1>
      <Card className="border border-border bg-base shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-bold text-text-primary">
            Segera Hadir di Fase 4
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-text-secondary">
          Halaman pencarian literatur berdasarkan makna kalimat akan tersedia
          setelah modul katalog dan indexing AI selesai pada Fase 3–4.
        </CardContent>
      </Card>
    </div>
  )
}
