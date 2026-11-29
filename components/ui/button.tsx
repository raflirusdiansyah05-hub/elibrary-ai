import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 ease-in-out outline-none select-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline:
          "border-primary bg-base text-primary hover:bg-primary-soft aria-expanded:bg-primary-soft",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-border/40 aria-expanded:bg-secondary",
        ghost:
          "text-text-primary hover:bg-primary-soft hover:text-primary aria-expanded:bg-primary-soft",
        destructive:
          "border-status-danger-text/40 bg-status-danger-bg text-status-danger-text hover:bg-status-danger-text hover:text-white focus-visible:ring-status-danger-text",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "min-h-[44px] gap-2 px-5 py-2.5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "min-h-[32px] gap-1 rounded-md px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-[36px] gap-1.5 rounded-lg px-3.5 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "min-h-[48px] gap-2 px-6 py-3 text-base",
        icon: "size-11",
        "icon-xs": "size-8 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 rounded-lg",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
