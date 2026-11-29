import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

export type IndexingStatus =
  | "belum"
  | "diproses"
  | "siap"
  | "terbatas"
  | "gagal"

const STATUS_CONFIG: Record<
  IndexingStatus,
  {
    label: string
    classes: string
    icon: React.ComponentType<{ className?: string }>
    spin?: boolean
  }
> = {
  belum: {
    label: "Belum diproses",
    classes: "bg-status-neutral-bg text-status-neutral-text",
    icon: Clock,
  },
  diproses: {
    label: "Sedang diproses",
    classes: "bg-status-info-bg text-status-info-text",
    icon: Loader2,
    spin: true,
  },
  siap: {
    label: "Siap dicari",
    classes: "bg-status-success-bg text-status-success-text",
    icon: CheckCircle2,
  },
  terbatas: {
    label: "Hanya metadata",
    classes: "bg-status-warning-bg text-status-warning-text",
    icon: AlertTriangle,
  },
  gagal: {
    label: "Gagal diproses",
    classes: "bg-status-danger-bg text-status-danger-text",
    icon: XCircle,
  },
}

export function IndexStatusBadge({ status }: { status: IndexingStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.belum
  const Icon = cfg.icon

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        cfg.classes
      )}
    >
      <Icon
        className={cn("size-3.5 shrink-0", cfg.spin && "animate-spin")}
        aria-hidden="true"
      />
      <span>{cfg.label}</span>
    </span>
  )
}
