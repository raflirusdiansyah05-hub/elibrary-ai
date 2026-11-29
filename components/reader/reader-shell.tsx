"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const PdfReader = dynamic(
  () => import("@/components/reader/pdf-reader").then((m) => m.PdfReader),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[520px] w-full rounded-xl" />,
  }
)

const EpubReader = dynamic(
  () => import("@/components/reader/epub-reader").then((m) => m.EpubReader),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[520px] w-full rounded-xl" />,
  }
)

interface ReadPayload {
  signed_url: string
  file_format: "pdf" | "epub"
  book: {
    id: string
    title: string
    author: string
  }
}

export function ReaderShell({ borrowingId }: { borrowingId: string }) {
  const [payload, setPayload] = useState<ReadPayload | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    fetch(`/api/v1/borrowings/${borrowingId}/read`)
      .then(async (res) => {
        const json = await res.json()
        if (cancelled) return
        if (!res.ok) {
          setErrorMessage(
            json?.error?.message ?? "Tidak dapat membuka e-book ini."
          )
          setPayload(null)
          return
        }
        setErrorMessage(null)
        setPayload(json.data as ReadPayload)
      })
      .catch(() => {
        if (cancelled) return
        setErrorMessage("Terjadi gangguan jaringan saat memuat e-book.")
        setPayload(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [borrowingId, reloadKey])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-base p-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px] shrink-0"
            nativeButton={false}
            render={
              <Link href="/pinjaman">
                <ArrowLeft data-icon="inline-start" aria-hidden="true" />
                Kembali
              </Link>
            }
          />
          {payload && (
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-text-primary sm:text-lg">
                {payload.book.title}
              </h1>
              <p className="truncate text-xs text-text-secondary">
                {payload.book.author}
              </p>
            </div>
          )}
        </div>

        {payload && (
          <Badge
            variant="secondary"
            className="shrink-0 bg-primary-soft text-primary uppercase"
          >
            {payload.file_format}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <Skeleton className="h-[520px] w-full rounded-xl" />
      ) : errorMessage ? (
        <Card className="border border-border bg-base shadow-none">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <AlertCircle
              className="size-8 text-status-danger-text"
              aria-hidden="true"
            />
            <p className="max-w-md text-sm font-medium text-text-primary">
              {errorMessage}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsLoading(true)
                  setReloadKey((k) => k + 1)
                }}
              >
                <RefreshCw data-icon="inline-start" aria-hidden="true" />
                Muat Ulang
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/pinjaman">Kembali ke Pinjaman</Link>}
              />
            </div>
          </CardContent>
        </Card>
      ) : payload ? (
        payload.file_format === "pdf" ? (
          <PdfReader url={payload.signed_url} />
        ) : (
          <EpubReader url={payload.signed_url} title={payload.book.title} />
        )
      ) : null}
    </div>
  )
}
