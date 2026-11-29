"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, SearchX } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { SearchBookResult } from "@/lib/search/keyword-search"
import type { SearchMode } from "@/lib/search/semantic-search"
import type { CategoryItem } from "@/components/catalog/categories-manager"
import { ExampleQueryChips } from "@/components/search/example-query-chips"
import { FallbackBanner } from "@/components/search/fallback-banner"
import { SearchBar } from "@/components/search/search-bar"
import { SearchResultCard } from "@/components/search/search-result-card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface SearchClientProps {
  categories: CategoryItem[]
  initialQuery?: string
}

export function SearchClient({
  categories,
  initialQuery = "",
}: SearchClientProps) {
  const router = useRouter()
  const initialTrimmed = initialQuery.trim()
  const [inputValue, setInputValue] = useState(initialQuery)
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  )
  const [hasSearched, setHasSearched] = useState(initialTrimmed.length >= 3)
  const [isLoading, setIsLoading] = useState(initialTrimmed.length >= 3)
  const [mode, setMode] = useState<SearchMode>("semantik")
  const [results, setResults] = useState<SearchBookResult[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const executeSearch = useCallback(
    async (queryText: string, categoryId: number | null) => {
      const trimmed = queryText.trim()
      if (trimmed.length < 3) {
        toast.error("Masukkan minimal 3 karakter untuk mencari buku.")
        return
      }

      setHasSearched(true)
      setIsLoading(true)
      setErrorMessage(null)

      try {
        const res = await fetch("/api/v1/ai/semantic-search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: trimmed,
            category_id: categoryId ?? undefined,
            limit: 10,
          }),
        })
        const json = await res.json()

        if (!res.ok) {
          setErrorMessage(
            json?.error?.message ?? "Gagal menjalankan pencarian."
          )
          setResults([])
          return
        }

        setMode(json.data.mode)
        setResults(json.data.results ?? [])
      } catch {
        setErrorMessage("Tidak dapat terhubung ke server pencarian.")
        setResults([])
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    if (initialTrimmed.length < 3) return
    let cancelled = false

    fetch("/api/v1/ai/semantic-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: initialTrimmed,
        limit: 10,
      }),
    })
      .then(async (res) => {
        const json = await res.json()
        if (cancelled) return
        if (!res.ok) {
          setErrorMessage(
            json?.error?.message ?? "Gagal menjalankan pencarian."
          )
          setResults([])
          return
        }
        setMode(json.data.mode)
        setResults(json.data.results ?? [])
      })
      .catch(() => {
        if (cancelled) return
        setErrorMessage("Tidak dapat terhubung ke server pencarian.")
        setResults([])
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [initialTrimmed])

  function handleSearchSubmit(queryText: string) {
    const trimmed = queryText.trim()
    if (trimmed.length < 3) {
      toast.error("Masukkan minimal 3 karakter untuk mencari buku.")
      return
    }
    const params = new URLSearchParams({ q: trimmed })
    router.replace(`/cari?${params.toString()}`, { scroll: false })
    void executeSearch(trimmed, selectedCategoryId)
  }

  function handleCategoryChange(catId: number | null) {
    setSelectedCategoryId(catId)
    if (inputValue.trim().length >= 3 && hasSearched) {
      void executeSearch(inputValue, catId)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-16 z-10 flex flex-col gap-3 bg-surface pb-2 pt-1 md:static md:p-0">
        <SearchBar
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSearchSubmit}
          isLoading={isLoading}
        />

        {/* Chip filter kategori (horizontal scroll di mobile) */}
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Filter kategori pencarian"
        >
          <button
            type="button"
            onClick={() => handleCategoryChange(null)}
            className={cn(
              "min-h-[44px] shrink-0 rounded-lg border px-3.5 text-sm font-medium transition-colors duration-150",
              selectedCategoryId === null
                ? "border-primary bg-primary-soft text-primary"
                : "border-border bg-base text-text-secondary hover:text-text-primary"
            )}
          >
            Semua Kategori
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={cn(
                "min-h-[44px] shrink-0 rounded-lg border px-3.5 text-sm font-medium transition-colors duration-150",
                selectedCategoryId === cat.id
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border bg-base text-text-secondary hover:text-text-primary"
              )}
            >
              {cat.category_name}
            </button>
          ))}
        </div>
      </div>

      {!hasSearched && (
        <ExampleQueryChips
          onSelectQuery={(example) => {
            setInputValue(example)
            handleSearchSubmit(example)
          }}
        />
      )}

      {isLoading ? (
        <div className="flex flex-col gap-4" aria-busy="true">
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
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
              onClick={() => void executeSearch(inputValue, selectedCategoryId)}
            >
              Coba Lagi
            </Button>
          </CardContent>
        </Card>
      ) : hasSearched && results.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Buku tidak ditemukan secara kontekstual"
          description="Coba gunakan kalimat atau topik yang lebih umum, atau jelajahi seluruh koleksi di Katalog."
          ctaLabel="Buka Katalog"
          ctaHref="/katalog"
        />
      ) : hasSearched ? (
        <div className="flex flex-col gap-4">
          {mode === "kata_kunci" && <FallbackBanner />}
          <p className="text-sm text-text-secondary">
            Menampilkan {results.length} buku paling relevan:
          </p>
          <div className="flex flex-col gap-4">
            {results.map((book, idx) => (
              <SearchResultCard key={book.id} rank={idx + 1} book={book} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
