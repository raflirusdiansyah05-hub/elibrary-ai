"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react"
import { Document, Page, pdfjs } from "react-pdf"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

interface PdfReaderProps {
  url: string
}

export function PdfReader({ url }: PdfReaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState<number>(640)
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [scale, setScale] = useState<number>(1)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateWidth = () => {
      const next = Math.max(280, Math.min(el.clientWidth - 24, 860))
      setContainerWidth(next)
    }

    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-base p-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-[44px]"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft data-icon="inline-start" aria-hidden="true" />
            Sebelumnya
          </Button>
          <span className="px-2 text-sm font-medium text-text-primary">
            {numPages > 0 ? `Halaman ${pageNumber} / ${numPages}` : "Memuat..."}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-[44px]"
            disabled={numPages === 0 || pageNumber >= numPages}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
          >
            Berikutnya
            <ChevronRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Perkecil tampilan"
            disabled={scale <= 0.75}
            onClick={() => setScale((s) => Math.max(0.75, s - 0.25))}
          >
            <ZoomOut className="size-4" aria-hidden="true" />
          </Button>
          <span className="min-w-[48px] text-center text-sm font-medium text-text-primary">
            {Math.round(scale * 100)}%
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Perbesar tampilan"
            disabled={scale >= 2}
            onClick={() => setScale((s) => Math.min(2, s + 0.25))}
          >
            <ZoomIn className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex min-h-[480px] justify-center overflow-x-auto rounded-xl border border-border bg-base p-3"
      >
        {loadError ? (
          <div className="flex items-center justify-center p-8 text-center text-sm text-status-danger-text">
            {loadError}
          </div>
        ) : (
          <Document
            file={url}
            loading={<Skeleton className="h-[520px] w-full max-w-2xl" />}
            onLoadSuccess={({ numPages: total }) => {
              setNumPages(total)
              setLoadError(null)
            }}
            onLoadError={() => {
              setLoadError(
                "Gagal memuat berkas PDF. Silakan muat ulang halaman untuk mendapatkan tautan baca baru."
              )
            }}
          >
            <Page
              pageNumber={pageNumber}
              width={Math.round(containerWidth * scale)}
              renderTextLayer
              renderAnnotationLayer
            />
          </Document>
        )}
      </div>
    </div>
  )
}
