import { cn } from "@/lib/utils"

const colors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  success: "bg-green-500/10 text-green-400 border-green-500/20",
  failed: "bg-red-500/10 text-red-400 border-red-500/20",
  timeout: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
}

const icons: Record<string, string> = {
  pending: "◔",
  success: "✓",
  failed: "✗",
  timeout: "⏱",
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium",
        colors[status] ?? colors.timeout,
        className
      )}
    >
      <span className="text-[10px]">{icons[status] ?? "•"}</span>
      {status}
    </span>
  )
}
