"use client"

import { useState } from "react"
import { FolderPlus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"

export interface CategoryItem {
  id: number
  category_name: string
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: CategoryItem[]
}) {
  const [categories, setCategories] =
    useState<CategoryItem[]>(initialCategories)
  const [newName, setNewName] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  const [editing, setEditing] = useState<CategoryItem | null>(null)
  const [editName, setEditName] = useState("")
  const [isSavingEdit, setIsSavingEdit] = useState(false)

  const [deleting, setDeleting] = useState<CategoryItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = newName.trim()
    if (trimmed.length < 2) {
      toast.error("Nama kategori minimal 2 karakter.")
      return
    }

    setIsCreating(true)
    try {
      const res = await fetch("/api/v1/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category_name: trimmed }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal menambahkan kategori.")
        return
      }

      const created: CategoryItem = json.data.category
      setCategories((prev) =>
        [...prev, created].sort((a, b) =>
          a.category_name.localeCompare(b.category_name)
        )
      )
      setNewName("")
      toast.success(`Kategori "${created.category_name}" ditambahkan.`)
    } catch {
      toast.error("Terjadi gangguan jaringan saat menambahkan kategori.")
    } finally {
      setIsCreating(false)
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return
    const trimmed = editName.trim()
    if (trimmed.length < 2) {
      toast.error("Nama kategori minimal 2 karakter.")
      return
    }

    setIsSavingEdit(true)
    try {
      const res = await fetch(`/api/v1/categories?id=${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category_name: trimmed }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal mengubah kategori.")
        return
      }

      const updated: CategoryItem = json.data.category
      setCategories((prev) =>
        prev
          .map((c) => (c.id === updated.id ? updated : c))
          .sort((a, b) => a.category_name.localeCompare(b.category_name))
      )
      setEditing(null)
      toast.success(`Kategori diperbarui menjadi "${updated.category_name}".`)
    } catch {
      toast.error("Terjadi gangguan jaringan saat memperbarui kategori.")
    } finally {
      setIsSavingEdit(false)
    }
  }

  async function handleDelete() {
    if (!deleting) return
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/v1/categories?id=${deleting.id}`, {
        method: "DELETE",
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Gagal menghapus kategori.")
        return
      }

      setCategories((prev) => prev.filter((c) => c.id !== deleting.id))
      toast.success(`Kategori "${deleting.category_name}" dihapus.`)
      setDeleting(null)
    } catch {
      toast.error("Terjadi gangguan jaringan saat menghapus kategori.")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="border border-border bg-base shadow-none">
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleCreate}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex flex-1 flex-col gap-1.5">
              <label
                htmlFor="new-category-name"
                className="text-sm font-medium text-text-primary"
              >
                Tambah Kategori Baru
              </label>
              <Input
                id="new-category-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Misal: Sistem Operasi & Komputasi"
                maxLength={100}
              />
            </div>
            <Button type="submit" disabled={isCreating}>
              <FolderPlus data-icon="inline-start" aria-hidden="true" />
              {isCreating ? "Menyimpan..." : "Tambah Kategori"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {categories.length === 0 ? (
        <Card className="border border-border bg-base shadow-none">
          <CardContent className="py-10 text-center text-sm text-text-secondary">
            Belum ada kategori. Tambahkan kategori pertama menggunakan formulir
            di atas.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Mobile: list kartu */}
          <div className="flex flex-col gap-3 md:hidden">
            {categories.map((cat) => (
              <Card
                key={cat.id}
                className="border border-border bg-base shadow-none"
              >
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <span className="font-medium text-text-primary">
                    {cat.category_name}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-[44px]"
                      onClick={() => {
                        setEditing(cat)
                        setEditName(cat.category_name)
                      }}
                    >
                      <Pencil data-icon="inline-start" aria-hidden="true" />
                      Ubah
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="min-h-[44px]"
                      onClick={() => setDeleting(cat)}
                    >
                      <Trash2 data-icon="inline-start" aria-hidden="true" />
                      Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop: tabel */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-base md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Kategori</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-medium text-text-primary">
                      {cat.category_name}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-h-[44px]"
                          onClick={() => {
                            setEditing(cat)
                            setEditName(cat.category_name)
                          }}
                        >
                          <Pencil data-icon="inline-start" aria-hidden="true" />
                          Ubah
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="min-h-[44px]"
                          onClick={() => setDeleting(cat)}
                        >
                          <Trash2 data-icon="inline-start" aria-hidden="true" />
                          Hapus
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open && !isSavingEdit) setEditing(null)
        }}
      >
        <DialogContent className="bg-base sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-text-primary">
              Ubah Nama Kategori
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-category-name"
                className="text-sm font-medium text-text-primary"
              >
                Nama Kategori
              </label>
              <Input
                id="edit-category-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={100}
                required
              />
            </div>
            <DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={isSavingEdit}
                onClick={() => setEditing(null)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSavingEdit}>
                {isSavingEdit ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null)
        }}
        title="Hapus Kategori"
        description={
          deleting
            ? `Apakah Anda yakin ingin menghapus kategori "${deleting.category_name}"? Penghapusan akan ditolak jika masih ada buku yang memakai kategori ini.`
            : ""
        }
        confirmLabel="Hapus Kategori"
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
