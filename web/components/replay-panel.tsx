"use client"

import { useEffect, useState } from "react"
import { replays as replaysApi } from "@/lib/api"
import { StatusBadge } from "@/components/status-badge"
import type { ReplayResponse } from "@/types/api"

interface ReplayPanelProps {
  eventId: string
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
      <div className="flex flex-col items-center justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="mt-3 text-sm text-muted-foreground">
          Loading replays...
        </p>
      </div>
    )
  }

  if (merged.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card">
          <span className="text-xl text-muted-foreground/40">↻</span>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          No replays yet
        </p>
        <p className="mt-1 text-xs text-muted-foreground/60">
          Use the Payload tab to replay this event
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {merged.map((replay, i) => (
        <div
          key={replay.id}
          className="animate-fade-in-up rounded-lg border border-border bg-card/50 p-3 transition-colors hover:border-[#2a2a2a]"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <div className="flex items-center gap-3">
            <StatusBadge status={replay.status} />
            <span className="flex-1 truncate font-mono text-xs text-muted-foreground">
              {replay.target_url}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-4 text-xs">
            {replay.status_code != null && (
              <span className="flex items-center gap-1.5">
                <span className="text-muted-foreground/60">Status</span>
                <span className="font-mono font-medium text-foreground">
                  {replay.status_code}
                </span>
              </span>
            )}
            {replay.duration_ms != null && (
              <span className="flex items-center gap-1.5">
                <span className="text-muted-foreground/60">Duration</span>
                <span className="font-mono font-medium text-foreground">
                  {replay.duration_ms}ms
                </span>
              </span>
            )}
            {replay.error && (
              <span className="flex items-center gap-1.5">
                <span className="text-muted-foreground/60">Error</span>
                <span className="font-medium text-destructive">
                  {replay.error}
                </span>
              </span>
            )}
            <span className="ml-auto text-muted-foreground/50">
              {new Date(replay.created_at).toLocaleTimeString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
