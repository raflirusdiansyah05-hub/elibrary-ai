import { AlertTriangle, BookCheck, CheckCircle2, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  calculateRemainingDays,
  type BorrowingStatus,
} from "@/lib/borrowing/rules"

interface LoanBadgeProps {
  status: BorrowingStatus
  dueDate: string
}

export function LoanBadge({ status, dueDate }: LoanBadgeProps) {
  if (status === "dikembalikan") {
    return (
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-status-neutral-bg px-2.5 py-1 text-xs font-medium text-status-neutral-text">
        <BookCheck className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Dikembalikan</span>
      </span>
    )
  }

  const info = calculateRemainingDays(dueDate)

  if (status === "kedaluwarsa" || info.isExpired) {
    return (
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-status-neutral-bg px-2.5 py-1 text-xs font-medium text-status-neutral-text">
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Berakhir</span>
      </span>
    )
  }

  if (info.isExpiringSoon) {
    const label =
      info.remainingDays < 1
        ? "Berakhir hari ini"
        : `Jatuh tempo ${info.remainingDays} hari lagi`
    return (
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-status-warning-bg px-2.5 py-1 text-xs font-medium text-status-warning-text">
        <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full bg-status-success-bg px-2.5 py-1 text-xs font-medium text-status-success-text"
      )}
    >
      <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
      <span>Dipinjam</span>
    </span>
  )
}
