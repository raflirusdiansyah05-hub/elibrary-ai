import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { connection } from "next/server"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { borrowingIdParamSchema } from "@/lib/validations/borrowing"
import { ReaderShell } from "@/components/reader/reader-shell"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Baca E-Book",
}

async function BacaContent({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "anggota") redirect(getRoleHomePath(user.role))

  const { id } = await params
  const idCheck = borrowingIdParamSchema.safeParse(id)
  if (!idCheck.success) notFound()

  return <ReaderShell borrowingId={idCheck.data} />
}

export default function BacaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[560px] w-full rounded-xl" />}>
      <BacaContent params={params} />
    </Suspense>
  )
}
