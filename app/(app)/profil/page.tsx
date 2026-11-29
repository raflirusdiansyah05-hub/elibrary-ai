import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Mail, Shield, User } from "lucide-react"
import { getCurrentUser } from "@/lib/auth/require-role"
import { ROLE_LABELS } from "@/lib/constants"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { LogoutButton } from "@/components/shared/logout-button"

export const metadata: Metadata = {
  title: "Profil",
}

async function ProfilContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold text-text-primary">Profil Pengguna</h1>
      <p className="mt-1 text-sm text-text-secondary">
        Informasi akun Anda yang terhubung melalui Single Sign-On Google.
      </p>

      <Card className="mt-6 border border-border bg-base shadow-none">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-text-primary">
            {user.full_name}
          </CardTitle>
          <CardDescription className="text-sm text-text-secondary">
            Detail identitas dan hak akses Anda di E-Library AI.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
            <User className="size-4 shrink-0 text-text-secondary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs text-text-secondary">Nama Lengkap</p>
              <p className="truncate text-sm font-medium text-text-primary">
                {user.full_name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
            <Mail className="size-4 shrink-0 text-text-secondary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs text-text-secondary">Alamat Email</p>
              <p className="truncate text-sm font-medium text-text-primary">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
            <Shield className="size-4 shrink-0 text-text-secondary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="text-xs text-text-secondary">Peran</p>
              <Badge
                variant="secondary"
                className="w-fit bg-status-info-bg text-status-info-text"
              >
                {ROLE_LABELS[user.role]}
              </Badge>
            </div>
          </div>
        </CardContent>

        <CardFooter className="border-t border-border bg-surface/60">
          <LogoutButton variant="destructive" />
        </CardFooter>
      </Card>
    </div>
  )
}

export default function ProfilPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-72 max-w-xl rounded-xl" />}>
      <ProfilContent />
    </Suspense>
  )
}
