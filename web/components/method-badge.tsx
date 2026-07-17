import { cn } from "@/lib/utils"

const colors: Record<string, string> = {
  POST: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  GET: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  PUT: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  DELETE: "bg-red-500/10 text-red-400 border-red-500/20",
  PATCH: "bg-purple-500/10 text-purple-400 border-purple-500/20",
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
        "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-mono font-semibold tracking-wide",
        colors[upper] ?? colors.GET,
        className
      )}
    >
      {upper}
    </span>
  )
}
