"use client"

const DEFAULT_EXAMPLE_QUERIES = [
  "buku tentang algoritma dasar dan struktur data",
  "pengantar basis data relasional dan SQL",
  "etika kecerdasan buatan di dunia pendidikan",
] as const

interface ExampleQueryChipsProps {
  onSelectQuery: (query: string) => void
}

export function ExampleQueryChips({ onSelectQuery }: ExampleQueryChipsProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-text-secondary">
        Coba contoh kueri berikut:
      </p>
      <div className="flex flex-wrap gap-2">
        {DEFAULT_EXAMPLE_QUERIES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => onSelectQuery(example)}
            className="min-h-[44px] rounded-lg border border-border bg-base px-3.5 py-2 text-left text-sm text-text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            &ldquo;{example}&rdquo;
          </button>
        ))}
      </div>
    </div>
  )
}
