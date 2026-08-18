import { cn } from "@/lib/utils"

interface TunnelStatusBadgeProps {
  status: "active" | "inactive"
  className?: string
}

export function TunnelStatusBadge({ status, className }: TunnelStatusBadgeProps) {
  const isActive = status === "active"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium",
        isActive
          ? "bg-[var(--warning-soft)] text-[var(--warning-deep)]"
          : "bg-[var(--canvas-soft-2)] text-[var(--mute)]",
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {isActive && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--warning-deep)] opacity-75" />
        )}
        <span
          className={cn(
            "relative inline-flex h-2 w-2 rounded-full",
            isActive ? "bg-[var(--warning-deep)]" : "bg-[var(--mute)]"
          )}
        />
      </span>
      {status}
    </span>
  )
}
