import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-base">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Image
            src="/images/logo.png"
            alt="Logo E-Library AI"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0"
            priority
          />
          <span className="text-lg font-bold tracking-tight text-text-primary">
            E-Library AI
          </span>
        </Link>

        <nav aria-label="Navigasi utama">
          <Button
            variant="default"
            nativeButton={false}
            render={<Link href="/login">Masuk</Link>}
          />
        </nav>
      </div>
    </header>
  )
}
