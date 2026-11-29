import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/require-role"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Katalog Buku",
}

export default async function KatalogPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-text-primary">Katalog Buku</h1>
      <Card className="border border-border bg-base shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-bold text-text-primary">
            Segera Hadir di Fase 3
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-text-secondary">
          Daftar koleksi e-book beserta filter kategori akan tersedia pada Fase 3.
        </CardContent>
      </Card>
    </div>
  )
}
