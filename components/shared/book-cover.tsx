import { cn } from "@/lib/utils"

interface BookCoverProps {
  title: string
  author: string
  size?: "sm" | "md" | "lg"
  className?: string
}

export function BookCover({
  title,
  author,
  size = "md",
  className,
}: BookCoverProps) {
  return (
    <div
      className={cn(
        "flex aspect-[2/3] flex-col justify-between overflow-hidden rounded-lg border border-border bg-primary-soft p-3",
        size === "sm" && "p-2",
        size === "lg" && "p-5",
        className
      )}
    >
      <div className="h-1 w-8 rounded-full bg-primary" aria-hidden="true" />
      <div className="my-auto flex flex-col gap-1.5">
        <p
          className={cn(
            "font-bold leading-snug text-text-primary",
            size === "sm" && "line-clamp-3 text-xs",
            size === "md" && "line-clamp-4 text-sm",
            size === "lg" && "line-clamp-5 text-lg"
          )}
        >
          {title}
        </p>
      </div>
      <p
        className={cn(
          "truncate font-medium text-text-secondary",
          size === "sm" ? "text-[11px]" : "text-xs"
        )}
      >
        {author}
      </p>
    </div>
  )
}
