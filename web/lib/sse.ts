"use client"

import { useEffect, useRef, useState } from "react"

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

type SSEHandler = (data: unknown) => void

export function useSSE(
  endpointId: string | null,
  handlers: Record<string, SSEHandler>
) {
  const esRef = useRef<EventSource | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!endpointId) return

    const url = `${BASE}/api/v1/endpoints/${endpointId}/stream`
    const es = new EventSource(url, { withCredentials: true })
    esRef.current = es
    let reconnectAttempts = 0
    const MAX_RECONNECTS = 5

    es.onopen = () => {
      setConnected(true)
      reconnectAttempts = 0
    }

    Object.entries(handlers).forEach(([event, handler]) => {
      es.addEventListener(event, (e: MessageEvent) => {
        try {
          handler(JSON.parse(e.data))
        } catch {
          console.error(`Failed to parse SSE event "${event}":`, e.data)
        }
      })
    })

    es.onerror = () => {
      reconnectAttempts++
      if (reconnectAttempts > MAX_RECONNECTS) {
        console.error("[sse] max reconnect attempts reached")
        es.close()
        esRef.current = null
        window.location.href = "/auth/login"
        return
      }
      console.warn(`[sse] connection error, reconnecting (${reconnectAttempts}/${MAX_RECONNECTS})`)
      setConnected(false)
    }

    return () => {
      es.close()
      esRef.current = null
      setConnected(false)
    }
  }, [endpointId]) // eslint-disable-line react-hooks/exhaustive-deps

  return { connected }
}
