import { cn } from "@/lib/utils"

const colors: Record<string, string> = {
  POST: "bg-blue-500/10 text-blue-400",
  GET: "bg-zinc-500/10 text-zinc-400",
  PUT: "bg-orange-500/10 text-orange-400",
  DELETE: "bg-red-500/10 text-red-400",
  PATCH: "bg-purple-500/10 text-purple-400",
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
        "inline-flex items-center rounded px-1.5 py-0.5 text-xs font-mono font-medium",
        colors[upper] ?? colors.GET,
        className
      )}
    >
      {upper}
    </span>
  )
}
