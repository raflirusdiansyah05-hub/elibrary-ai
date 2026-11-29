import { Suspense } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser } from "@/lib/auth/require-role"
import { AppShell } from "@/components/shared/app-shell"
import { Skeleton } from "@/components/ui/skeleton"

async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  return <AppShell user={user}>{children}</AppShell>
}

export default function AppGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface p-6">
          <div className="mx-auto max-w-[1200px] flex flex-col gap-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      }
    >
      <AuthenticatedLayout>{children}</AuthenticatedLayout>
    </Suspense>
  )
}
