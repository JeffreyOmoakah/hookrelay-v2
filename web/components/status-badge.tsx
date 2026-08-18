import { cn } from "@/lib/utils"

const colors: Record<string, string> = {
  pending: "bg-[var(--warning-soft)] text-[var(--warning-deep)]",
  success: "bg-[var(--cyan-soft)] text-[var(--cyan-deep)]",
  failed: "bg-[var(--error-soft)] text-[var(--error-deep)]",
  timeout: "bg-[var(--canvas-soft-2)] text-[var(--mute)]",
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
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
        colors[status] ?? colors.timeout,
        className
      )}
    >
      <span className="text-[10px]">{icons[status] ?? "•"}</span>
      {status}
    </span>
  )
}
