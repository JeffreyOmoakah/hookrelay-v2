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
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium",
        isActive
          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
          : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {isActive && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
        )}
        <span
          className={cn(
            "relative inline-flex h-2 w-2 rounded-full",
            isActive ? "bg-amber-400" : "bg-zinc-400"
          )}
        />
      </span>
      {status}
    </span>
  )
}
