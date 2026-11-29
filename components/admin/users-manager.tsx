"use client"

import { useCallback, useEffect, useState } from "react"
import { AlertCircle, ChevronDown, Search, Users } from "lucide-react"
import { toast } from "sonner"
import { ROLE_LABELS, USER_ROLES, type UserRole } from "@/lib/constants"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"

interface AdminUserItem {
  id: string
  email: string
  full_name: string
  role_name: UserRole
  created_at: string
}

interface PaginationState {
  page: number
  page_size: number
  total_items: number
  total_pages: number
}

interface PendingRoleChange {
  user: AdminUserItem
  nextRole: UserRole
}

export function UsersManager({ currentUserId }: { currentUserId: string }) {
  const [query, setQuery] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [page, setPage] = useState(1)
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    page_size: 20,
    total_items: 0,
    total_pages: 1,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [pendingChange, setPendingChange] = useState<PendingRoleChange | null>(
    null
  )
  const [isUpdating, setIsUpdating] = useState(false)

  const loadUsers = useCallback(async (q: string, targetPage: number) => {
    try {
      const params = new URLSearchParams({
        q,
        page: String(targetPage),
        page_size: "20",
      })
      const res = await fetch(`/api/v1/admin/users?${params.toString()}`)
      const json = await res.json()

      if (!res.ok) {
        setErrorMessage(
          json?.error?.message ?? "Gagal memuat daftar pengguna."
        )
        setUsers([])
        return
      }

      setUsers(json.data.users)
      setPagination(json.data.pagination)
    } catch {
      setErrorMessage("Tidak dapat terhubung ke server. Periksa koneksi Anda.")
      setUsers([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({
      q: query,
      page: String(page),
      page_size: "20",
    })

    fetch(`/api/v1/admin/users?${params.toString()}`)
      .then(async (res) => {
        const json = await res.json()
        if (cancelled) return
        if (!res.ok) {
          setErrorMessage(
            json?.error?.message ?? "Gagal memuat daftar pengguna."
          )
          setUsers([])
          return
        }
        setErrorMessage(null)
        setUsers(json.data.users)
        setPagination(json.data.pagination)
      })
      .catch(() => {
        if (cancelled) return
        setErrorMessage("Tidak dapat terhubung ke server. Periksa koneksi Anda.")
        setUsers([])
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [query, page])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setErrorMessage(null)
    setPage(1)
    setQuery(searchInput.trim())
  }

  async function handleConfirmRoleChange() {
    if (!pendingChange) return
    setIsUpdating(true)

    try {
      const res = await fetch(
        `/api/v1/admin/users/${pendingChange.user.id}/role`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role_name: pendingChange.nextRole }),
        }
      )
      const json = await res.json()

      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal mengubah peran pengguna.")
        return
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === pendingChange.user.id
            ? { ...u, role_name: pendingChange.nextRole }
            : u
        )
      )
      toast.success(
        `Peran ${pendingChange.user.full_name} diubah menjadi ${ROLE_LABELS[pendingChange.nextRole]}.`
      )
      setPendingChange(null)
    } catch {
      toast.error("Terjadi gangguan jaringan saat mengubah peran.")
    } finally {
      setIsUpdating(false)
    }
  }

  function renderRoleAction(item: AdminUserItem) {
    const isSelf = item.id === currentUserId
    if (isSelf) {
      return (
        <span className="text-xs font-medium text-text-secondary">
          Akun Anda
        </span>
      )
    }

    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="sm" className="min-h-[44px]">
              <span>Ubah Peran</span>
              <ChevronDown data-icon="inline-end" aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            {USER_ROLES.map((roleOption) => (
              <DropdownMenuItem
                key={roleOption}
                disabled={roleOption === item.role_name}
                onClick={() =>
                  setPendingChange({ user: item, nextRole: roleOption })
                }
              >
                {ROLE_LABELS[roleOption]}
                {roleOption === item.role_name ? " (Saat ini)" : ""}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari berdasarkan nama atau email..."
            aria-label="Cari pengguna berdasarkan nama atau email"
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="default">
          Cari
        </Button>
      </form>

      {isLoading ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : errorMessage ? (
        <Card className="border border-border bg-base shadow-none">
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <AlertCircle
              className="size-8 text-status-danger-text"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-text-primary">
              {errorMessage}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsLoading(true)
                setErrorMessage(null)
                void loadUsers(query, page)
              }}
            >
              Coba Lagi
            </Button>
          </CardContent>
        </Card>
      ) : users.length === 0 ? (
        <Card className="border border-border bg-base shadow-none">
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <Users className="size-8 text-text-secondary" aria-hidden="true" />
            <p className="text-base font-bold text-text-primary">
              Pengguna tidak ditemukan
            </p>
            <p className="text-sm text-text-secondary">
              {query
                ? "Tidak ada pengguna yang cocok dengan kata kunci pencarian Anda."
                : "Belum ada pengguna terdaftar di sistem."}
            </p>
            {query && (
              <Button
                type="button"
                variant="outline"
                className="mt-2"
                onClick={() => {
                  setIsLoading(true)
                  setErrorMessage(null)
                  setSearchInput("")
                  setQuery("")
                  setPage(1)
                }}
              >
                Tampilkan Semua Pengguna
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Tampilan mobile: daftar kartu */}
          <div className="flex flex-col gap-3 md:hidden">
            {users.map((item) => (
              <Card
                key={item.id}
                className="border border-border bg-base shadow-none"
              >
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-text-primary">
                        {item.full_name}
                      </p>
                      <p className="truncate text-sm text-text-secondary">
                        {item.email}
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="shrink-0 bg-status-info-bg text-status-info-text"
                    >
                      {ROLE_LABELS[item.role_name]}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-end border-t border-border pt-3">
                    {renderRoleAction(item)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Tampilan desktop: tabel */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-base md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Peran</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-text-primary">
                      {item.full_name}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {item.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="bg-status-info-bg text-status-info-text"
                      >
                        {ROLE_LABELS[item.role_name]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {renderRoleAction(item)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-text-secondary">
                Halaman {pagination.page} dari {pagination.total_pages} (
                {pagination.total_items} pengguna)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true)
                    setPage((p) => Math.max(1, p - 1))
                  }}
                >
                  Sebelumnya
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= pagination.total_pages}
                  onClick={() => {
                    setIsLoading(true)
                    setPage((p) => Math.min(pagination.total_pages, p + 1))
                  }}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={pendingChange !== null}
        onOpenChange={(open) => {
          if (!open && !isUpdating) setPendingChange(null)
        }}
        title="Konfirmasi Perubahan Peran"
        description={
          pendingChange
            ? `Ubah peran ${pendingChange.user.full_name} (${pendingChange.user.email}) menjadi ${ROLE_LABELS[pendingChange.nextRole]}?`
            : ""
        }
        confirmLabel="Simpan Peran"
        isLoading={isUpdating}
        onConfirm={() => void handleConfirmRoleChange()}
      />
    </div>
  )
}
