import type { Metadata } from "next"
import Link from "next/link"
import { PublicNavbar } from "@/components/shared/public-navbar"
import { PublicFooter } from "@/components/shared/public-footer"

export const metadata: Metadata = {
  title: "Syarat Ketentuan",
  description:
    "Aturan penggunaan platform, peminjaman e-book, dan hak akses di E-Library AI.",
}

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicNavbar />

      <main className="flex-1 px-4 py-10 md:px-8 md:py-14">
        <article className="mx-auto max-w-[65ch] rounded-xl border border-border bg-base p-6 md:p-8">
          <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
            Syarat Ketentuan
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Terakhir diperbarui: 29 November 2026
          </p>

          <div className="mt-6 flex flex-col gap-5 text-base leading-relaxed text-text-primary">
            <section>
              <h2 className="text-lg font-bold text-text-primary">
                1. Ketentuan Akses dan Peran Pengguna
              </h2>
              <p className="mt-2 text-text-secondary">
                Akses ke E-Library AI menggunakan akun Google yang diizinkan
                oleh pengelola sistem. Pengguna memiliki peran sebagai Anggota,
                Pustakawan, atau Administrator sesuai kewenangan yang ditetapkan.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-text-primary">
                2. Aturan Peminjaman E-Book
              </h2>
              <p className="mt-2 text-text-secondary">
                Setiap Anggota dapat meminjam maksimal 3 e-book aktif secara
                bersamaan dengan durasi pinjaman 7 hari. Pinjaman aktif dapat
                diperpanjang 1 kali untuk tambahan 7 hari, atau dikembalikan
                lebih awal agar kuota pinjaman dapat digunakan kembali.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-text-primary">
                3. Hak Cipta dan Koleksi Digital
              </h2>
              <p className="mt-2 text-text-secondary">
                Koleksi yang diunggah ke dalam platform merupakan literatur
                berlisensi terbuka, domain publik, atau materi yang memiliki
                izin distribusi resmi. Pengguna dilarang menyalahgunakan tautan
                baca sementara atau mendistribusikan ulang berkas tanpa izin.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-text-primary">
                4. Batasan Layanan
              </h2>
              <p className="mt-2 text-text-secondary">
                Hasil pencarian semantik dan rekomendasi bersifat membantu
                penemuan literatur. Katalog lengkap tetap dapat dijelajahi
                secara langsung apabila layanan pencarian AI sedang tidak
                tersedia.
              </p>
            </section>
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Kembali ke halaman utama
            </Link>
          </div>
        </article>
      </main>

      <PublicFooter />
    </div>
  )
}
