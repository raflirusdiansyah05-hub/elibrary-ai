import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Koleksi Pustakawan",
}

export default async function PustakawanKoleksiPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "pustakawan") redirect(getRoleHomePath(user.role))

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-text-primary">
        Manajemen Koleksi
      </h1>
      <Card className="border border-border bg-base shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-bold text-text-primary">
            Segera Hadir di Fase 3
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-text-secondary">
          Pengelolaan koleksi e-book, unggah PDF/EPUB, dan pemantauan
          pemrosesan AI akan tersedia pada Fase 3.
        </CardContent>
      </Card>
    </div>
  )
}
