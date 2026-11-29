"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookMarked, Home, Library, Search } from "lucide-react"
import { cn } from "@/lib/utils"

const MEMBER_NAV_ITEMS = [
  { href: "/beranda", label: "Beranda", icon: Home },
  { href: "/cari", label: "Cari", icon: Search },
  { href: "/katalog", label: "Katalog", icon: Library },
  { href: "/pinjaman", label: "Pinjaman", icon: BookMarked },
] as const

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navigasi bawah Anggota"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-base pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {MEMBER_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
                  isActive
                    ? "bg-primary-soft text-primary"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
