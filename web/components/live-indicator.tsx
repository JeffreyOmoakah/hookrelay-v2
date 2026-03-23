import { cn } from "@/lib/utils"

interface LiveIndicatorProps {
  connected: boolean
  className?: string
}

export function LiveIndicator({ connected, className }: LiveIndicatorProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", className)}>
      <span
        className={cn(
          "inline-block h-2 w-2 rounded-full",
          connected
            ? "bg-green-500 animate-pulse"
            : "bg-zinc-500"
        )}
      />
      {connected ? "Live" : "Disconnected"}
    </span>
  )
}
