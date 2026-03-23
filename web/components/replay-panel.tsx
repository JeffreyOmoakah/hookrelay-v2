"use client"

import { useEffect, useState } from "react"
import { replays as replaysApi } from "@/lib/api"
import { StatusBadge } from "@/components/status-badge"
import type { ReplayResponse } from "@/types/api"

interface ReplayPanelProps {
  eventId: string
  /** Externally injected replays from SSE updates */
  sseReplays?: ReplayResponse[]
}

export function ReplayPanel({ eventId, sseReplays }: ReplayPanelProps) {
  const [replaysList, setReplaysList] = useState<ReplayResponse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    replaysApi
      .list(eventId)
      .then((data) => setReplaysList(data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [eventId])

  // Merge SSE replays — update existing or prepend new
  const merged = [...replaysList]
  if (sseReplays) {
    for (const ssr of sseReplays) {
      const idx = merged.findIndex((r) => r.id === ssr.id)
      if (idx >= 0) {
        merged[idx] = ssr
      } else {
        merged.unshift(ssr)
      }
    }
  }

  if (loading) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Loading replays...
      </p>
    )
  }

  if (merged.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No replays yet. Use the Payload tab to replay this event.
      </p>
    )
  }

  return (
    <div className="divide-y divide-border">
      {merged.map((replay) => (
        <div key={replay.id} className="flex items-center gap-3 px-1 py-3">
          <StatusBadge status={replay.status} />
          <span className="truncate text-xs text-muted-foreground font-mono">
            {replay.target_url}
          </span>
          <span className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            {replay.status_code != null && (
              <span className="font-mono">{replay.status_code}</span>
            )}
            {replay.duration_ms != null && (
              <span>{replay.duration_ms}ms</span>
            )}
            <span>
              {new Date(replay.created_at).toLocaleTimeString()}
            </span>
          </span>
        </div>
      ))}
    </div>
  )
}
