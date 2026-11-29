import Link from "next/link"
import { BookCover } from "@/components/shared/book-cover"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

export interface BookCardData {
  id: string
  title: string
  author: string
  category_name: string
  file_format?: string | null
}

export function BookCard({ book }: { book: BookCardData }) {
  return (
    <Link
      href={`/buku/${book.id}`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <Card className="h-full border border-border bg-base py-0 shadow-none transition-colors duration-150 group-hover:border-primary">
        <CardContent className="flex h-full flex-row gap-4 p-4 md:flex-col md:gap-3">
          <div className="w-20 shrink-0 md:w-full">
            <BookCover
              title={book.title}
              author={book.author}
              size="md"
              className="w-full"
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h3 className="line-clamp-2 text-lg font-bold leading-snug text-text-primary group-hover:text-primary">
                {book.title}
              </h3>
              <p className="truncate text-sm text-text-secondary">
                {book.author}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Badge
                variant="secondary"
                className="max-w-full truncate bg-primary-soft text-primary"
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
