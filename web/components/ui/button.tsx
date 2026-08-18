import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-[var(--link)]/30 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-[var(--ink)] text-[var(--canvas)] hover:bg-[var(--ink)]/90",
        secondary: "bg-[var(--canvas)] text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--canvas-soft)]",
        outline: "border-[var(--hairline)] bg-[var(--canvas)] text-[var(--ink)] hover:bg-[var(--canvas-soft)]",
        ghost: "text-[var(--body)] hover:bg-[var(--canvas-soft-2)] hover:text-[var(--ink)]",
        destructive: "bg-[var(--error)] text-white hover:bg-[var(--error-deep)]",
        link: "text-[var(--link)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 text-body-sm",
        xs: "h-6 px-2 text-xs rounded-sm",
        sm: "h-7 px-2.5 text-body-sm rounded-sm",
        lg: "h-12 px-6 text-body-md font-medium rounded-pill",
        pill: "h-10 px-5 text-body-sm font-medium rounded-pill",
        "pill-lg": "h-12 px-6 text-body-md font-medium rounded-pill",
        icon: "size-10 rounded-full border-[var(--hairline)]",
        "icon-sm": "size-7 rounded-full",
        "icon-xs": "size-6 rounded-full",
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
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
