import Link from "next/link"

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-base">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-6 text-sm text-text-secondary md:flex-row md:items-center md:justify-between md:px-8">
        <p>
          E-Library AI, Kelompok 5, Universitas Gunadarma
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/privacy-policy"
            className="inline-flex min-h-[44px] items-center text-text-secondary underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Kebijakan Privasi
          </Link>
          <Link
            href="/terms"
            className="inline-flex min-h-[44px] items-center text-text-secondary underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Syarat Ketentuan
          </Link>
        </div>
      </div>
    </footer>
  )
}
