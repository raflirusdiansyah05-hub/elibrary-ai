"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookPlus,
  FolderKanban,
  Library,
  Search,
  User,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/lib/constants"
import { ROLE_LABELS } from "@/lib/constants"
import { LogoutButton } from "@/components/shared/logout-button"

export interface NavLinkItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

export function getStaffNavItems(role: UserRole): NavLinkItem[] {
  if (role === "pustakawan") {
    return [
      { href: "/pustakawan/koleksi", label: "Koleksi", icon: Library },
      { href: "/pustakawan/koleksi/baru", label: "Tambah Buku", icon: BookPlus },
      { href: "/pustakawan/kategori", label: "Kategori", icon: FolderKanban },
      { href: "/katalog", label: "Katalog", icon: Library },
      { href: "/profil", label: "Profil", icon: User },
    ]
  }

  return [
    { href: "/admin/pengguna", label: "Pengguna", icon: Users },
    { href: "/cari", label: "Cari", icon: Search },
    { href: "/katalog", label: "Katalog", icon: Library },
    { href: "/profil", label: "Profil", icon: User },
  ]
}

interface SidebarProps {
  role: UserRole
  userName: string
  onNavigate?: () => void
}

export function SidebarContent({ role, userName, onNavigate }: SidebarProps) {
  const pathname = usePathname()
  const items = getStaffNavItems(role)

  return (
    <div className="flex h-full flex-col justify-between bg-base p-4">
      <div className="flex flex-col gap-6">
        <Link
          href={role === "pustakawan" ? "/pustakawan/koleksi" : "/admin/pengguna"}
          onClick={onNavigate}
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Image
            src="/images/logo.png"
            alt="Logo E-Library AI"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0"
          />
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-text-primary">
              E-Library AI
            </span>
            <span className="text-xs text-text-secondary">
              {ROLE_LABELS[role]}
            </span>
          </div>
        </Link>

        <nav aria-label="Menu navigasi">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const Icon = item.icon
              const isActive =
                pathname === item.href ||
                (item.href !== "/pustakawan/koleksi" &&
                  pathname.startsWith(`${item.href}/`))
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      isActive
                        ? "bg-primary-soft text-primary"
                        : "text-text-secondary hover:bg-surface hover:text-text-primary"
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className="px-2">
          <p className="truncate text-sm font-medium text-text-primary">
            {userName}
          </p>
          <p className="text-xs text-text-secondary">{ROLE_LABELS[role]}</p>
        </div>
        <LogoutButton variant="outline" fullWidth />
      </div>
    </div>
  )
}
