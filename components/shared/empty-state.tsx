import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  ctaLabel?: string
  ctaHref?: string
  onCtaClick?: () => void
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
  onCtaClick,
}: EmptyStateProps) {
  return (
    <Card className="border border-border bg-base shadow-none">
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-xl bg-surface text-text-secondary">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <h3 className="text-base font-bold text-text-primary">{title}</h3>
        <p className="max-w-md text-sm leading-relaxed text-text-secondary">
          {description}
        </p>
        {ctaLabel && ctaHref && (
          <Button
            variant="default"
            className="mt-1"
            nativeButton={false}
            render={<Link href={ctaHref}>{ctaLabel}</Link>}
          />
        )}
        {ctaLabel && !ctaHref && onCtaClick && (
          <Button
            type="button"
            variant="default"
            className="mt-1"
            onClick={onCtaClick}
          >
            {ctaLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
