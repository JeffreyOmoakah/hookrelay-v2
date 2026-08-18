import { cn } from "@/lib/utils"

const colors: Record<string, string> = {
  POST: "bg-[var(--link-bg-soft)] text-[var(--link)]",
  GET: "bg-[var(--canvas-soft-2)] text-[var(--mute)]",
  PUT: "bg-[var(--warning-soft)] text-[var(--warning-deep)]",
  DELETE: "bg-[var(--error-soft)] text-[var(--error)]",
  PATCH: "bg-[var(--violet-soft)] text-[var(--violet)]",
}

interface MethodBadgeProps {
  method: string
  className?: string
}

export function MethodBadge({ method, className }: MethodBadgeProps) {
  const upper = method.toUpperCase()
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10px] font-mono font-semibold tracking-wide",
        colors[upper] ?? colors.GET,
        className
      )}
    >
      {upper}
    </span>
  )
}
