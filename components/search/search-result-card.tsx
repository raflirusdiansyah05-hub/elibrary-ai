import Link from "next/link"
import type { SearchBookResult } from "@/lib/search/keyword-search"
import { BookCover } from "@/components/shared/book-cover"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

interface SearchResultCardProps {
  rank: number
  book: SearchBookResult
}

function formatSimilarity(score: number): string {
  return score.toFixed(2).replace(".", ",")
}

export function SearchResultCard({ rank, book }: SearchResultCardProps) {
  return (
    <Link
      href={`/buku/${book.id}`}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <Card className="border border-border bg-base py-0 shadow-none transition-colors duration-150 group-hover:border-primary">
        <CardContent className="flex flex-row gap-4 p-4">
          <div className="w-20 shrink-0 sm:w-24">
            <BookCover
              title={book.title}
              author={book.author}
              size="sm"
              className="w-full"
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-primary">
                  Peringkat #{rank}
                </span>
                {book.similarity !== null && (
                  <span
                    title="Seberapa dekat makna buku dengan kueri Anda"
                    className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary"
                  >
                    Kemiripan {formatSimilarity(book.similarity)}
                  </span>
                )}
              </div>

              <h3 className="line-clamp-2 text-lg font-bold leading-snug text-text-primary group-hover:text-primary">
                {book.title}
              </h3>
              <p className="truncate text-sm text-text-secondary">
                {book.author}
              </p>
              <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                {book.synopsis}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Badge
                variant="secondary"
                className="bg-primary-soft text-primary"
              >
                {book.category_name}
              </Badge>
              {book.file_format && (
                <Badge
                  variant="secondary"
                  className="bg-status-neutral-bg text-status-neutral-text uppercase"
                >
                  {book.file_format}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
