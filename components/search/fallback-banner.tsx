import { AlertTriangle } from "lucide-react"

export function FallbackBanner() {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl bg-status-warning-bg p-3.5 text-sm text-status-warning-text"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        Pencarian AI sedang tidak tersedia. Menampilkan hasil berdasarkan judul
        dan penulis.
      </span>
    </div>
  )
}
