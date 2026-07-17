import { cn } from "@/lib/utils"

interface LiveIndicatorProps {
  connected: boolean
  className?: string
}

export function LiveIndicator({ connected, className }: LiveIndicatorProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs font-medium", className)}>
      <span className="relative flex h-2.5 w-2.5">
        {connected && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-40" />
        )}
        <span
          className={cn(
            "relative inline-flex h-2.5 w-2.5 rounded-full",
            connected ? "bg-green-500" : "bg-zinc-600"
          )}
        />
      </span>
      <span className={connected ? "text-green-400" : "text-muted-foreground"}>
        {connected ? "Live" : "Disconnected"}
      </span>
    </span>
  )
}
