"use client"

import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (query: string) => void
  isLoading?: boolean
  placeholder?: string
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  placeholder = "Misal: buku tentang algoritma dasar dan struktur data",
}: SearchBarProps) {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit(value.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-text-secondary"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Cari buku berdasarkan topik atau kalimat"
          className="min-h-[52px] pl-11 text-base"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="min-h-[52px] px-6"
        disabled={isLoading}
      >
        {isLoading ? "Mencari..." : "Cari"}
      </Button>
    </form>
  )
}
