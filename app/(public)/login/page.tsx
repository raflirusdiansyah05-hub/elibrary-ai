import { Suspense } from "react"
import type { Metadata } from "next"
import { LoginCard } from "@/components/auth/login-card"
import { PublicNavbar } from "@/components/shared/public-navbar"
import { PublicFooter } from "@/components/shared/public-footer"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke E-Library AI menggunakan Single Sign-On Google.",
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 md:px-8">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-xl border border-border bg-base p-6">
              <Skeleton className="mx-auto h-8 w-40" />
              <Skeleton className="mt-4 h-6 w-3/4 mx-auto" />
              <Skeleton className="mt-6 h-12 w-full" />
            </div>
          }
        >
          <LoginCard />
        </Suspense>
      </main>

      <PublicFooter />
    </div>
  )
}
