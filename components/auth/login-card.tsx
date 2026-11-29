"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AlertCircle, Loader2, LogIn } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"

function resolveErrorMessage(errorCode: string | null): string | null {
  if (!errorCode) return null
  const normalized = errorCode.toLowerCase()
  if (
    normalized === "domain_not_allowed" ||
    normalized.includes("database") ||
    normalized.includes("server_error")
  ) {
    return "Akun tidak dapat didaftarkan. Pastikan Anda memakai email yang diizinkan."
  }
  return "Proses masuk tidak dapat diselesaikan. Silakan coba kembali dengan akun Google Anda."
}

export function LoginCard() {
  const searchParams = useSearchParams()
  const errorMessage = resolveErrorMessage(searchParams.get("error"))
  const [isLoading, setIsLoading] = useState(false)
  const [clientError, setClientError] = useState<string | null>(null)

  async function handleGoogleLogin() {
    setIsLoading(true)
    setClientError(null)

    try {
      const supabase = createClient()
      const redirectTo = `${window.location.origin}/api/v1/auth/sso/callback`

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      })

      if (error) {
        const msg =
          "Gagal memulai proses masuk dengan Google. Silakan coba beberapa saat lagi."
        setClientError(msg)
        toast.error(msg)
        setIsLoading(false)
      }
    } catch {
      const msg = "Terjadi gangguan jaringan saat menghubungi layanan autentikasi."
      setClientError(msg)
      toast.error(msg)
      setIsLoading(false)
    }
  }

  const activeError = clientError ?? errorMessage

  return (
    <Card className="w-full max-w-md border border-border bg-base shadow-none">
      <CardHeader className="items-center text-center">
        <Link
          href="/"
          className="mb-2 inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Image
            src="/images/logo.png"
            alt="Logo E-Library AI"
            width={32}
            height={32}
            className="h-8 w-8"
          />
          <span className="text-lg font-bold text-text-primary">
            E-Library AI
          </span>
        </Link>
        <CardTitle className="text-2xl font-bold text-text-primary">
          Masuk ke Akun Anda
        </CardTitle>
        <CardDescription className="text-sm text-text-secondary">
          Gunakan akun Google atau email kampus Anda untuk mengakses katalog,
          pencarian semantik, dan peminjaman e-book.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {activeError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg bg-status-danger-bg p-3 text-sm text-status-danger-text"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{activeError}</span>
          </div>
        )}

        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={isLoading}
          onClick={handleGoogleLogin}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" aria-hidden="true" />
              Mengalihkan ke Google...
            </>
          ) : (
            <>
              <LogIn data-icon="inline-start" aria-hidden="true" />
              Masuk dengan Google
            </>
          )}
        </Button>
      </CardContent>

      <CardFooter className="flex flex-col gap-2 border-t border-border bg-surface/60 text-center text-xs text-text-secondary">
        <p>
          Dengan masuk, Anda menyetujui{" "}
          <Link
            href="/terms"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Syarat Ketentuan
          </Link>{" "}
          dan{" "}
          <Link
            href="/privacy-policy"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Kebijakan Privasi
          </Link>
          .
        </p>
      </CardFooter>
    </Card>
  )
}
