import type { Metadata } from "next"
import Link from "next/link"
import { PublicNavbar } from "@/components/shared/public-navbar"
import { PublicFooter } from "@/components/shared/public-footer"

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Informasi pengumpulan data, autentikasi SSO Google, dan penggunaan Gemini API di E-Library AI.",
}

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicNavbar />

      <main className="flex-1 px-4 py-10 md:px-8 md:py-14">
        <article className="mx-auto max-w-[65ch] rounded-xl border border-border bg-base p-6 md:p-8">
          <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
            Kebijakan Privasi
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Terakhir diperbarui: 29 November 2026
          </p>

          <div className="mt-6 flex flex-col gap-5 text-base leading-relaxed text-text-primary">
            <section>
              <h2 className="text-lg font-bold text-text-primary">
                1. Data yang Kami Kumpulkan
              </h2>
              <p className="mt-2 text-text-secondary">
                Saat Anda masuk menggunakan Single Sign-On (SSO) Google, sistem
                menerima nama lengkap dan alamat email dari penyedia identitas.
                E-Library AI tidak menyimpan kata sandi pengguna sama sekali.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-text-primary">
                2. Riwayat Peminjaman dan Rekomendasi
              </h2>
              <p className="mt-2 text-text-secondary">
                Data buku yang Anda pinjam, perpanjang, dan kembalikan disimpan
                untuk mengelola masa aktif pinjaman serta menyusun daftar
                rekomendasi bacaan yang relevan dengan minat Anda.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-text-primary">
                3. Pemrosesan Pencarian melalui Gemini API
              </h2>
              <p className="mt-2 text-text-secondary">
                Kueri pencarian semantik yang Anda masukkan dan potongan teks
                dari koleksi buku berlisensi terbuka dikirimkan ke layanan
                Gemini API untuk menghasilkan representasi makna (embedding).
                Pada konfigurasi paket gratis Gemini API, konten yang dikirim
                dapat digunakan oleh Google sesuai ketentuan layanan mereka,
                sehingga koleksi yang diindeks dibatasi pada materi berlisensi
                terbuka, domain publik, atau berizin.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-text-primary">
                4. Keamanan dan Penyimpanan Berkas
              </h2>
              <p className="mt-2 text-text-secondary">
                Seluruh lalu lintas aplikasi dilindungi HTTPS. Berkas e-book
                disimpan secara privat dan hanya dapat diakses melalui tautan
                sementara selama masa pinjaman Anda aktif.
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
