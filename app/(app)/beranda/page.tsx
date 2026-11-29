import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { BookMarked, Library } from "lucide-react"
import { getCurrentUser, getRoleHomePath } from "@/lib/auth/require-role"
import { getRecommendationsForUser } from "@/lib/recommendations/recommend-books"
import { createClient } from "@/lib/supabase/server"
import { MemberHomeSearch } from "@/components/home/member-home-search"
import { BookCard } from "@/components/shared/book-card"
import { EmptyState } from "@/components/shared/empty-state"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Beranda",
}

async function BerandaContent() {
  await connection()
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (user.role !== "anggota") redirect(getRoleHomePath(user.role))

  const supabase = await createClient()
  const [{ data: activeBorrowings }, recommendations] = await Promise.all([
    supabase
      .from("borrowings")
      .select("id, due_date, books(id, title, author)")
      .eq("user_id", user.id)
      .eq("status", "dipinjam")
      .gt("due_date", new Date().toISOString())
      .order("due_date", { ascending: true })
      .limit(3),
    getRecommendationsForUser(user.id, 8),
  ])

  const recommendationTitle =
    recommendations.basis === "riwayat"
      ? "Berdasarkan riwayat pinjaman Anda"
      : "Koleksi terbaru"

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Selamat datang, {user.full_name}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Temukan literatur relevan berdasarkan makna kalimat atau lanjutkan
            bacaan Anda.
          </p>
        </div>

        <MemberHomeSearch />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-text-primary">
            Pinjaman Aktif
          </h2>
          <Link
            href="/pinjaman"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        {!activeBorrowings || activeBorrowings.length === 0 ? (
          <EmptyState
            icon={BookMarked}
            title="Belum ada pinjaman aktif"
            description="Jelajahi katalog atau cari topik yang Anda butuhkan untuk meminjam e-book."
            ctaLabel="Jelajahi Katalog"
            ctaHref="/katalog"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {activeBorrowings.map((item) => {
              const book = item.books as {
                id: string
                title: string
                author: string
              } | null
              if (!book) return null
              return (
                <Card
                  key={item.id}
                  className="border border-border bg-base shadow-none"
                >
                  <CardContent className="flex flex-col justify-between gap-3 p-4">
                    <div>
                      <h3 className="line-clamp-2 font-bold text-text-primary">
                        {book.title}
                      </h3>
                      <p className="mt-1 truncate text-sm text-text-secondary">
                        {book.author}
                      </p>
                    </div>
                    <Link
                      href={`/baca/${item.id}`}
                      className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary hover:underline"
                    >
                      Lanjutkan Membaca
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-text-primary">
          {recommendationTitle}
        </h2>

        {recommendations.books.length === 0 ? (
          <EmptyState
            icon={Library}
            title="Koleksi belum tersedia"
            description="Belum ada buku yang dapat direkomendasikan saat ini."
            ctaLabel="Buka Katalog"
            ctaHref="/katalog"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {recommendations.books.map((book) => (
              <BookCard
                key={book.id}
                book={{
                  id: book.id,
                  title: book.title,
                  author: book.author,
                  category_name: book.category_name,
                  file_format: book.file_format,
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default function BerandaPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
      <BerandaContent />
    </Suspense>
  )
}
