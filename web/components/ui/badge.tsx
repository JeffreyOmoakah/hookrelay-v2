import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-caption font-medium whitespace-nowrap transition-all [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-[var(--canvas-soft)] text-[var(--body)]",
        secondary: "bg-[var(--canvas-soft-2)] text-[var(--body)]",
        destructive: "bg-[var(--error-soft)] text-[var(--error-deep)]",
        outline: "border-[var(--hairline)] text-[var(--ink)]",
        success: "bg-[var(--cyan-soft)] text-[var(--cyan-deep)]",
        warning: "bg-[var(--warning-soft)] text-[var(--warning-deep)]",
        link: "bg-[var(--link-bg-soft)] text-[var(--link)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
