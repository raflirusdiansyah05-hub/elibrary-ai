"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Library, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CategoryItem } from "@/components/catalog/categories-manager"
import { BookCard, type BookCardData } from "@/components/shared/book-card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

interface ApiBookRow {
  id: string
  title: string
  author: string
  categories: { id: number; category_name: string } | null
  book_files: Array<{ file_format: string; file_size_mb: number }> | null
}

export function CatalogBrowser({
  categories,
}: {
  categories: CategoryItem[]
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  )
  const [searchInput, setSearchInput] = useState("")
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)

  const [books, setBooks] = useState<BookCardData[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({
      q: query,
      page: String(page),
      page_size: "12",
    })
    if (selectedCategoryId !== null) {
      params.set("category_id", String(selectedCategoryId))
    }

    fetch(`/api/v1/books?${params.toString()}`)
      .then(async (res) => {
        const json = await res.json()
        if (cancelled) return
        if (!res.ok) {
          setErrorMessage(json?.error?.message ?? "Gagal memuat katalog buku.")
          setBooks([])
          return
        }

        const mapped: BookCardData[] = (
          (json.data.books ?? []) as ApiBookRow[]
        ).map((row) => ({
          id: row.id,
          title: row.title,
          author: row.author,
          category_name: row.categories?.category_name ?? "Umum",
          file_format: row.book_files?.[0]?.file_format ?? null,
        }))

        setErrorMessage(null)
        setBooks(mapped)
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
  }, [query, selectedCategoryId, page])

  function handleSelectCategory(catId: number | null) {
    setIsLoading(true)
    setPage(1)
    setSelectedCategoryId(catId)
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setPage(1)
    setQuery(searchInput.trim())
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      {/* Mobile: chip kategori horizontal */}
      <div
        className="flex gap-2 overflow-x-auto pb-1 md:hidden"
        role="tablist"
        aria-label="Filter kategori"
      >
        <button
          type="button"
          onClick={() => handleSelectCategory(null)}
          className={cn(
            "min-h-[44px] shrink-0 rounded-lg border px-4 text-sm font-medium transition-colors duration-150",
            selectedCategoryId === null
              ? "border-primary bg-primary-soft text-primary"
              : "border-border bg-base text-text-secondary hover:text-text-primary"
          )}
        >
          Semua
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.id)}
            className={cn(
              "min-h-[44px] shrink-0 rounded-lg border px-4 text-sm font-medium transition-colors duration-150",
              selectedCategoryId === cat.id
                ? "border-primary bg-primary-soft text-primary"
                : "border-border bg-base text-text-secondary hover:text-text-primary"
            )}
          >
            {cat.category_name}
          </button>
        ))}
      </div>

      {/* Desktop: sidebar filter kategori */}
      <aside className="hidden w-56 shrink-0 rounded-xl border border-border bg-base p-4 md:block">
        <h2 className="text-sm font-bold text-text-primary">Kategori</h2>
        <ul className="mt-3 flex flex-col gap-1">
          <li>
            <button
              type="button"
              onClick={() => handleSelectCategory(null)}
              className={cn(
                "flex min-h-[44px] w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors duration-150",
                selectedCategoryId === null
                  ? "bg-primary-soft text-primary"
                  : "text-text-secondary hover:bg-surface hover:text-text-primary"
              )}
            >
              Semua Kategori
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={cn(
                  "flex min-h-[44px] w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors duration-150",
                  selectedCategoryId === cat.id
                    ? "bg-primary-soft text-primary"
                    : "text-text-secondary hover:bg-surface hover:text-text-primary"
                )}
              >
                {cat.category_name}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Konten utama katalog */}
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2 sm:flex-row"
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
              placeholder="Cari judul buku atau nama penulis..."
              aria-label="Cari judul atau penulis"
              className="pl-9"
            />
          </div>
          <Button type="submit">Cari</Button>
        </form>

        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
            aria-busy="true"
          >
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-64 w-full rounded-xl" />
            ))}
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
            icon={Library}
            title="Buku tidak ditemukan"
            description={
              query || selectedCategoryId !== null
                ? "Tidak ada koleksi yang sesuai dengan filter atau kata kunci Anda."
                : "Koleksi katalog perpustakaan saat ini masih kosong."
            }
            ctaLabel={
              query || selectedCategoryId !== null ? "Reset Filter" : undefined
            }
            onCtaClick={
              query || selectedCategoryId !== null
                ? () => {
                    setIsLoading(true)
                    setSearchInput("")
                    setQuery("")
                    setSelectedCategoryId(null)
                    setPage(1)
                  }
                : undefined
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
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
    </div>
  )
}
