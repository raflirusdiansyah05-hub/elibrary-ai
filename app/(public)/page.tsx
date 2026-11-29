import Link from "next/link"
import { BookOpenCheck, FileText, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PublicNavbar } from "@/components/shared/public-navbar"
import { PublicFooter } from "@/components/shared/public-footer"

const EXAMPLE_QUERIES = [
  "buku tentang algoritma dasar dan struktur data",
  "pengantar basis data relasional dan SQL",
  "etika kecerdasan buatan di dunia pendidikan",
] as const

const STEPS = [
  {
    step: "1",
    title: "Cari dengan kalimat biasa",
    description:
      "Ketik topik atau kebutuhan bacaan Anda. Sistem mencocokkan makna kalimat dengan isi dan sinopsis buku.",
    icon: Search,
  },
  {
    step: "2",
    title: "Pinjam",
    description:
      "Pinjam hingga 3 e-book aktif dengan durasi 7 hari dan perpanjang langsung bila masih dibutuhkan.",
    icon: BookOpenCheck,
  },
  {
    step: "3",
    title: "Baca",
    description:
      "Buka berkas PDF atau EPUB langsung di browser selama masa pinjam aktif tanpa memasang aplikasi tambahan.",
    icon: FileText,
  },
] as const

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-base py-12 md:py-20">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-bold tracking-tight text-text-primary md:text-5xl md:leading-[1.15]">
                Temukan Literatur Akademik Berdasarkan Makna Kalimat
              </h1>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-text-secondary md:text-lg">
                E-Library AI membantu mahasiswa dan civitas akademika menemukan
                buku relevan tanpa harus mengingat judul persisnya, lalu
                meminjam dan membacanya langsung di browser.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/login">Masuk dengan Google</Link>}
                />
              </div>

              <div className="mt-8 border-t border-border pt-6">
                <p className="text-sm font-medium text-text-secondary">
                  Contoh kueri pencarian setelah Anda masuk:
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {EXAMPLE_QUERIES.map((query) => (
                    <li
                      key={query}
                      className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary"
                    >
                      &ldquo;{query}&rdquo;
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Cara Kerja */}
        <section className="py-12 md:py-16">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8">
            <h2 className="text-xl font-bold text-text-primary md:text-2xl">
              Cara Kerja
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
              {STEPS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.step}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-base p-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-medium text-text-secondary">
                        Langkah {item.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-text-primary">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {item.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
