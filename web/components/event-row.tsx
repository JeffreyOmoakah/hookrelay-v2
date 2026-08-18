import { cn } from "@/lib/utils"
import { MethodBadge } from "@/components/method-badge"
import type { EventResponse } from "@/types/api"

interface EventRowProps {
  event: EventResponse
  selected: boolean
  onClick: () => void
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  )
  if (seconds < 5) return "just now"
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const methodBorder: Record<string, string> = {
  POST: "border-l-blue-500",
  GET: "border-l-zinc-500",
  PUT: "border-l-orange-500",
  DELETE: "border-l-red-500",
  PATCH: "border-l-purple-500",
}

export function EventRow({ event, selected, onClick }: EventRowProps) {
  const bodyPreview = event.raw_body
    ? event.raw_body.slice(0, 60) + (event.raw_body.length > 60 ? "…" : "")
    : "—"

  const border = methodBorder[event.method.toUpperCase()] ?? "border-l-zinc-500"

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left pl-3 pr-3 py-2.5 border-b border-[var(--hairline)] border-l-2 transition-all animate-fade-in",
        border,
        selected
          ? "bg-[var(--canvas-soft)]"
          : "hover:bg-[var(--canvas-soft-2)]"
      )}
    >
      <div className="flex items-center gap-2">
        <MethodBadge method={event.method} />
        <span className="text-xs text-[var(--mute)]">
          {timeAgo(event.received_at)}
        </span>
        <span className="ml-auto text-[10px] font-mono text-[var(--mute)]/50">
          {event.source_ip}
        </span>
      </div>
      <p className="mt-1 truncate font-mono text-xs text-[var(--body)]">
        {bodyPreview}
      </p>
    </button>
  )
}
