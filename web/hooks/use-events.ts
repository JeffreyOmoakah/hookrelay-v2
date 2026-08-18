"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { events as eventsApi } from "@/lib/api"
import { useSSE } from "@/lib/sse"
import type { EventResponse } from "@/types/api"

const PAGE_SIZE = 50

export function useEvents(endpointId: string) {
  const [events, setEvents] = useState<EventResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const offsetRef = useRef(0)

  useEffect(() => {
    setLoading(true)
    setError(null)
    offsetRef.current = 0
    eventsApi
      .list(endpointId, PAGE_SIZE, 0)
      .then((data) => {
        const list = data ?? []
        setEvents(list)
        setHasMore(list.length >= PAGE_SIZE)
        offsetRef.current = list.length
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load events")
      })
      .finally(() => setLoading(false))
  }, [endpointId])

  // SSE live updates
  const { connected } = useSSE(endpointId, {
    "webhook.captured": (data) => {
      const event = data as EventResponse
      setEvents((prev) => {
        // Avoid duplicates
        if (prev.some((e) => e.id === event.id)) return prev
        return [event, ...prev]
      })
    },
  })

  // Load more (pagination)
  const loadMore = useCallback(async () => {
    const data = await eventsApi.list(
      endpointId,
      PAGE_SIZE,
      offsetRef.current
    )
    const list = data ?? []
    setEvents((prev) => [...prev, ...list])
    setHasMore(list.length >= PAGE_SIZE)
    offsetRef.current += list.length
  }, [endpointId])

  return { events, loading, hasMore, loadMore, connected, error }
}
