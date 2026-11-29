"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, User, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { AuthenticatedUser } from "@/lib/auth/require-role"
import { BottomNav } from "@/components/shared/bottom-nav"
import { SidebarContent } from "@/components/shared/sidebar"
import { LogoutButton } from "@/components/shared/logout-button"
import { Button } from "@/components/ui/button"

const MEMBER_DESKTOP_LINKS = [
  { href: "/beranda", label: "Beranda" },
  { href: "/cari", label: "Cari" },
  { href: "/katalog", label: "Katalog" },
  { href: "/pinjaman", label: "Pinjaman" },
] as const

interface AppShellProps {
  user: AuthenticatedUser
  children: React.ReactNode
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileMenuOpen(false)
      }
    }
    if (mobileMenuOpen) {
      window.addEventListener("keydown", handleKeyDown)
      return () => window.removeEventListener("keydown", handleKeyDown)
    }
  }, [mobileMenuOpen])

  if (user.role === "anggota") {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <header className="sticky top-0 z-30 border-b border-border bg-base">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-8">
            <Link
              href="/beranda"
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Image
                src="/images/logo.png"
                alt="Logo E-Library AI"
                width={32}
                height={32}
                className="h-8 w-8 shrink-0"
              />
              <span className="text-lg font-bold tracking-tight text-text-primary">
                E-Library AI
              </span>
            </Link>

            <nav
              aria-label="Navigasi desktop Anggota"
              className="hidden items-center gap-1 md:flex"
            >
              {MEMBER_DESKTOP_LINKS.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      isActive
                        ? "bg-primary-soft text-primary"
                        : "text-text-secondary hover:bg-surface hover:text-text-primary"
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/profil"
                aria-current={pathname === "/profil" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  pathname === "/profil"
                    ? "bg-primary-soft text-primary"
                    : "text-text-primary hover:bg-surface"
                )}
              >
                <User className="size-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Profil</span>
              </Link>
              <div className="hidden md:block">
                <LogoutButton variant="outline" />
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8">
          {children}
        </main>

        <BottomNav />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar desktop untuk Pustakawan & Administrator */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-base md:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent role={user.role} userName={user.full_name} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header mobile dengan tombol hamburger berlabel "Menu" */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-base px-4 md:hidden">
          <Link
            href={
              user.role === "pustakawan"
                ? "/pustakawan/koleksi"
                : "/admin/pengguna"
            }
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg"
          >
            <Image
              src="/images/logo.png"
              alt="Logo E-Library AI"
              width={32}
              height={32}
              className="h-8 w-8 shrink-0"
            />
            <span className="text-base font-bold text-text-primary">
              E-Library AI
            </span>
          </Link>

          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-controls="staff-mobile-drawer"
          >
            <Menu data-icon="inline-start" aria-hidden="true" />
            Menu
          </Button>
        </header>

        {/* Drawer mobile */}
        {mobileMenuOpen && (
          <div
            id="staff-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="fixed inset-0 z-50 flex md:hidden"
          >
            <div
              className="fixed inset-0 bg-text-primary/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-base">
              <div className="flex items-center justify-end border-b border-border px-4 py-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                >
                  <X data-icon="inline-start" aria-hidden="true" />
                  Tutup
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SidebarContent
                  role={user.role}
                  userName={user.full_name}
                  onNavigate={() => setMobileMenuOpen(false)}
                />
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
