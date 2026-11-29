"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  BookOpen,
  BookPlus,
  RefreshCw,
  Search,
  Settings2,
} from "lucide-react"
import { toast } from "sonner"
import {
  IndexStatusBadge,
  type IndexingStatus,
} from "@/components/shared/index-status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface LibrarianBookItem {
  id: string
  title: string
  author: string
  indexing_status: IndexingStatus
  categories: { id: number; category_name: string } | null
  book_files: Array<{ file_format: string; file_size_mb: number }> | null
}

export function LibrarianCollectionManager() {
  const [searchInput, setSearchInput] = useState("")
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const [books, setBooks] = useState<LibrarianBookItem[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [reindexingId, setReindexingId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({
      q: query,
      page: String(page),
      page_size: "12",
    })

    fetch(`/api/v1/books?${params.toString()}`)
      .then(async (res) => {
        const json = await res.json()
        if (cancelled) return
        if (!res.ok) {
          setErrorMessage(json?.error?.message ?? "Gagal memuat koleksi buku.")
          setBooks([])
          return
        }
        setErrorMessage(null)
        setBooks(json.data.books)
        setTotalPages(json.data.pagination.total_pages)
        setTotalItems(json.data.pagination.total_items)
      })
      .catch(() => {
        if (cancelled) return
        setErrorMessage("Tidak dapat terhubung ke server.")
        setBooks([])
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [query, page])

  async function handleReindex(bookId: string, title: string) {
    setReindexingId(bookId)
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId ? { ...b, indexing_status: "diproses" } : b
      )
    )

    try {
      const res = await fetch(`/api/v1/catalog/${bookId}/index`, {
        method: "POST",
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal memproses ulang buku.")
        return
      }

      const nextStatus: IndexingStatus = json.data.indexing_status
      setBooks((prev) =>
        prev.map((b) =>
          b.id === bookId ? { ...b, indexing_status: nextStatus } : b
        )
      )
      if (nextStatus === "gagal") {
        toast.error(`Pemrosesan AI "${title}" gagal.`)
      } else {
        toast.success(`Pemrosesan AI "${title}" selesai.`)
      }
    } catch {
      toast.error("Terjadi gangguan jaringan saat memproses ulang.")
    } finally {
      setReindexingId(null)
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setPage(1)
    setQuery(searchInput.trim())
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={handleSearch}
          className="flex flex-1 flex-col gap-2 sm:max-w-md sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari judul atau penulis..."
              aria-label="Cari judul atau penulis buku"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Cari
          </Button>
        </form>

        <Button
          nativeButton={false}
          render={
            <Link href="/pustakawan/koleksi/baru">
              <BookPlus data-icon="inline-start" aria-hidden="true" />
              Tambah Buku
            </Link>
          }
        />
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : errorMessage ? (
        <Card className="border border-border bg-base shadow-none">
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <AlertCircle
              className="size-8 text-status-danger-text"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-text-primary">
              {errorMessage}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsLoading(true)
                setQuery((q) => q)
              }}
            >
              Coba Lagi
            </Button>
          </CardContent>
        </Card>
      ) : books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada buku di koleksi"
          description={
            query
              ? "Tidak ada buku yang cocok dengan kata kunci pencarian Anda."
              : "Unggah berkas PDF atau EPUB pertama untuk mulai membangun koleksi."
          }
          ctaLabel={query ? "Reset Pencarian" : "Tambah Buku"}
          ctaHref={query ? undefined : "/pustakawan/koleksi/baru"}
          onCtaClick={
            query
              ? () => {
                  setIsLoading(true)
                  setSearchInput("")
                  setQuery("")
                  setPage(1)
                }
              : undefined
          }
        />
      ) : (
        <>
          {/* Mobile: list kartu */}
          <div className="flex flex-col gap-3 md:hidden">
            {books.map((book) => {
              const fmt = book.book_files?.[0]?.file_format ?? "-"
              return (
                <Card
                  key={book.id}
                  className="border border-border bg-base shadow-none"
                >
                  <CardContent className="flex flex-col gap-3 p-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="line-clamp-2 font-bold text-text-primary">
                        {book.title}
                      </h3>
                      <p className="text-sm text-text-secondary">
                        {book.author}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-primary-soft text-primary"
                      >
                        {book.categories?.category_name ?? "Umum"}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="bg-status-neutral-bg text-status-neutral-text uppercase"
                      >
                        {fmt}
                      </Badge>
                      <IndexStatusBadge status={book.indexing_status} />
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-[44px]"
                        disabled={reindexingId === book.id}
                        onClick={() => void handleReindex(book.id, book.title)}
                      >
                        <RefreshCw
                          data-icon="inline-start"
                          aria-hidden="true"
                        />
                        Proses Ulang
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        className="min-h-[44px]"
                        nativeButton={false}
                        render={
                          <Link href={`/pustakawan/koleksi/${book.id}`}>
                            <Settings2
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            Ubah
                          </Link>
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Desktop: tabel */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-base md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Penulis</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Status AI</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {books.map((book) => {
                  const fmt = book.book_files?.[0]?.file_format ?? "-"
                  return (
                    <TableRow key={book.id}>
                      <TableCell className="max-w-xs font-medium text-text-primary">
                        <span className="line-clamp-2">{book.title}</span>
                      </TableCell>
                      <TableCell className="text-text-secondary">
                        {book.author}
                      </TableCell>
                      <TableCell>
                        {book.categories?.category_name ?? "Umum"}
                      </TableCell>
                      <TableCell className="uppercase text-text-secondary">
                        {fmt}
                      </TableCell>
                      <TableCell>
                        <IndexStatusBadge status={book.indexing_status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="min-h-[44px]"
                            disabled={reindexingId === book.id}
                            onClick={() =>
                              void handleReindex(book.id, book.title)
                            }
                          >
                            <RefreshCw
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            Proses Ulang
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="min-h-[44px]"
                            nativeButton={false}
                            render={
                              <Link href={`/pustakawan/koleksi/${book.id}`}>
                                <Settings2
                                  data-icon="inline-start"
                                  aria-hidden="true"
                                />
                                Ubah
                              </Link>
                            }
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-text-secondary">
                Halaman {page} dari {totalPages} ({totalItems} buku)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true)
                    setPage((p) => Math.max(1, p - 1))
                  }}
                >
                  Sebelumnya
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setIsLoading(true)
                    setPage((p) => Math.min(totalPages, p + 1))
                  }}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
