"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ExampleQueryChips } from "@/components/search/example-query-chips"
import { SearchBar } from "@/components/search/search-bar"

export function MemberHomeSearch() {
  const router = useRouter()
  const [value, setValue] = useState("")

  function goToSearch(q: string) {
    const trimmed = q.trim()
    if (!trimmed) {
      router.push("/cari")
      return
    }
    const params = new URLSearchParams({ q: trimmed })
    router.push(`/cari?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-base p-4 sm:p-6">
      <SearchBar
        value={value}
        onChange={setValue}
        onSubmit={goToSearch}
      />
      <ExampleQueryChips onSelectQuery={goToSearch} />
    </div>
  )
}
