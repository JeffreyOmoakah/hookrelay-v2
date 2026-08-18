import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-sm border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2 text-body-sm text-[var(--ink)] transition-colors outline-none placeholder:text-[var(--mute)] focus-visible:border-[var(--link)] focus-visible:ring-3 focus-visible:ring-[var(--link)]/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
