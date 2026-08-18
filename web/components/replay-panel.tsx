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
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    replaysApi
      .list(eventId)
      .then((data) => setReplaysList(data ?? []))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load replays")
      })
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
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--ink)] border-t-transparent" />
        <p className="mt-3 text-sm text-[var(--body)]">
          Loading replays...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-[var(--error)]">{error}</p>
      </div>
    )
  }

  if (merged.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--canvas)]">
          <span className="text-xl text-[var(--mute)]/40">↻</span>
        </div>
        <p className="mt-3 text-sm text-[var(--body)]">
          No replays yet
        </p>
        <p className="mt-1 text-xs text-[var(--mute)]">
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
          className="animate-fade-in-up rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-3 transition-colors shadow-level-1 hover:border-[var(--hairline-strong)]"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <div className="flex items-center gap-3">
            <StatusBadge status={replay.status} />
            <span className="flex-1 truncate font-mono text-xs text-[var(--body)]">
              {replay.target_url}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-4 text-xs">
            {replay.status_code != null && (
              <span className="flex items-center gap-1.5">
                <span className="text-[var(--mute)]">Status</span>
                <span className="font-mono font-medium text-[var(--ink)]">
                  {replay.status_code}
                </span>
              </span>
            )}
            {replay.duration_ms != null && (
              <span className="flex items-center gap-1.5">
                <span className="text-[var(--mute)]">Duration</span>
                <span className="font-mono font-medium text-[var(--ink)]">
                  {replay.duration_ms}ms
                </span>
              </span>
            )}
            {replay.error && (
              <span className="flex items-center gap-1.5">
                <span className="text-[var(--mute)]">Error</span>
                <span className="font-medium text-[var(--error)]">
                  {replay.error}
                </span>
              </span>
            )}
            <span className="ml-auto text-[var(--mute)]">
              {new Date(replay.created_at).toLocaleTimeString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
