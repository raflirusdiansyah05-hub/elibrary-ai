"use client"

import { useState } from "react"
import { ReactReader } from "react-reader"

interface EpubReaderProps {
  url: string
  title: string
}

export function EpubReader({ url, title }: EpubReaderProps) {
  const [location, setLocation] = useState<string | number>(0)

  return (
    <div className="h-[calc(100dvh-14rem)] min-h-[460px] w-full overflow-hidden rounded-xl border border-border bg-base">
      <ReactReader
        url={url}
        title={title}
        location={location}
        locationChanged={(epubCfi: string) => setLocation(epubCfi)}
        epubInitOptions={{ openAs: "epub" }}
      />
    </div>
  )
}
