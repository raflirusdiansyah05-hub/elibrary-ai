import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "E-Library AI — Perpustakaan Digital Berbasis Pencarian Semantik",
    template: "%s | E-Library AI",
  },
  description:
    "Temukan buku dan literatur ilmiah berdasarkan makna kalimat, dapatkan rekomendasi dari riwayat pinjaman, dan baca e-book langsung di browser.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-surface text-text-primary font-sans">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  )
}
