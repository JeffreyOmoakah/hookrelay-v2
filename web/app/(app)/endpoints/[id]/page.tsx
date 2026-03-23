"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams } from "next/navigation"
import { endpoints as endpointsApi, replays as replaysApi } from "@/lib/api"
import { useSSE } from "@/lib/sse"
import { useEvents } from "@/hooks/use-events"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopyButton } from "@/components/copy-button"
import { LiveIndicator } from "@/components/live-indicator"
import { EventRow } from "@/components/event-row"
import { PayloadEditor } from "@/components/payload-editor"
import { ReplayPanel } from "@/components/replay-panel"
import { MethodBadge } from "@/components/method-badge"
import { ScenarioList, SaveScenarioDialog } from "@/components/scenario-list"
import { Inbox, Send, FlaskConical } from "lucide-react"
import type { EndpointResponse, EventResponse, ReplayResponse } from "@/types/api"

const TARGET_URL_KEY = "hookrelay:target_url"

export default function EndpointViewPage() {
  const params = useParams<{ id: string }>()
  const endpointId = params.id

  // Endpoint info
  const [endpoint, setEndpoint] = useState<EndpointResponse | null>(null)

  // Event feed
  const { events, loading, hasMore, loadMore, connected } =
    useEvents(endpointId)

  // Selected event
  const [selectedEvent, setSelectedEvent] = useState<EventResponse | null>(null)

  // Payload editor state
  const [editorValue, setEditorValue] = useState("")
  const [targetUrl, setTargetUrl] = useState("")
  const [replaying, setReplaying] = useState(false)
  const [replayResult, setReplayResult] = useState<ReplayResponse | null>(null)

  // SSE replay updates
  const [sseReplays, setSseReplays] = useState<ReplayResponse[]>([])

  // Save as scenario
  const [saveScenarioOpen, setSaveScenarioOpen] = useState(false)
  const [scenarioKey, setScenarioKey] = useState(0) // bump to refresh ScenarioList

  // Track original body to detect edits
  const [originalBody, setOriginalBody] = useState("")

  // Listen for replay.completed SSE
  useSSE(endpointId, {
    "replay.completed": (data) => {
      const replay = data as ReplayResponse
      setSseReplays((prev) => {
        const idx = prev.findIndex((r) => r.id === replay.id)
        if (idx >= 0) {
          const next = [...prev]
          next[idx] = replay
          return next
        }
        return [replay, ...prev]
      })
      // Update inline result if it matches
      setReplayResult((prev) =>
        prev && prev.id === replay.id ? replay : prev
      )
    },
  })

  // Fetch endpoint metadata
  useEffect(() => {
    endpointsApi.list().then((list) => {
      const ep = (list ?? []).find((e) => e.id === endpointId)
      if (ep) setEndpoint(ep)
    })
  }, [endpointId])

  // Restore target URL from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(TARGET_URL_KEY)
    if (saved) setTargetUrl(saved)
  }, [])

  // When event is selected, populate editor
  useEffect(() => {
    if (selectedEvent) {
      const body = selectedEvent.body
        ? JSON.stringify(selectedEvent.body, null, 2)
        : selectedEvent.raw_body ?? ""
      setEditorValue(body)
      setOriginalBody(body)
      setReplayResult(null)
    }
  }, [selectedEvent])

  // Persist target URL
  const onTargetUrlChange = useCallback((val: string) => {
    setTargetUrl(val)
    localStorage.setItem(TARGET_URL_KEY, val)
  }, [])

  // Replay handlers
  async function onReplay(useModified: boolean) {
    if (!selectedEvent || !targetUrl.trim()) return
    setReplaying(true)
    setReplayResult(null)
    try {
      let modifiedBody: Record<string, unknown> | undefined
      if (useModified) {
        try {
          modifiedBody = JSON.parse(editorValue)
        } catch {
          // If editor content isn't valid JSON, send as-is won't work — alert
          setReplaying(false)
          return
        }
      }
      const result = await replaysApi.enqueue(selectedEvent.id, {
        target_url: targetUrl.trim(),
        modified_body: modifiedBody,
      })
      setReplayResult(result)
    } catch {
      // error handled by api.ts
    } finally {
      setReplaying(false)
    }
  }

  const captureUrl = endpoint
    ? `hookrelay.dev/hooks/${endpoint.slug}`
    : ""

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Left panel — Event feed (40%) */}
      <div className="flex w-[40%] min-w-[300px] flex-col border-r border-border">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <LiveIndicator connected={connected} />
          </div>
        </div>

        {/* Endpoint URL */}
        {endpoint && (
          <div className="flex items-center gap-1.5 border-b border-border px-4 py-2">
            <code className="flex-1 truncate font-mono text-xs text-muted-foreground">
              {captureUrl}
            </code>
            <CopyButton value={`https://${captureUrl}`} />
          </div>
        )}

        {/* Scenarios */}
        <ScenarioList key={scenarioKey} endpointId={endpointId} />

        {/* Event list */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading events...
            </p>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Inbox className="h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                No events yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground/60">
                Send a webhook to your capture URL
              </p>
            </div>
          ) : (
            <>
              {events.map((ev) => (
                <EventRow
                  key={ev.id}
                  event={ev}
                  selected={selectedEvent?.id === ev.id}
                  onClick={() => setSelectedEvent(ev)}
                />
              ))}
              {hasMore && (
                <div className="p-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs"
                    onClick={loadMore}
                  >
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right panel — Event detail (60%) */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {!selectedEvent ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <Inbox className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-2 text-sm text-muted-foreground">
                Select an event to inspect
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Event header */}
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <MethodBadge method={selectedEvent.method} />
              <span className="text-sm text-muted-foreground">
                {new Date(selectedEvent.received_at).toLocaleString()}
              </span>
              <span className="ml-auto text-xs text-muted-foreground/60">
                {selectedEvent.id}
              </span>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="payload" className="flex flex-1 flex-col overflow-hidden">
              <TabsList className="mx-4 mt-2">
                <TabsTrigger value="payload">Payload</TabsTrigger>
                <TabsTrigger value="headers">Headers</TabsTrigger>
                <TabsTrigger value="replays">Replays</TabsTrigger>
              </TabsList>

              {/* Payload tab */}
              <TabsContent
                value="payload"
                className="flex-1 overflow-y-auto px-4 py-3"
              >
                <PayloadEditor
                  value={editorValue}
                  onChange={setEditorValue}
                  className="rounded-md border border-border overflow-hidden"
                />

                <div className="mt-4 space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="target-url" className="text-xs">
                      Target URL
                    </Label>
                    <Input
                      id="target-url"
                      placeholder="https://localhost:3001/webhooks"
                      value={targetUrl}
                      onChange={(e) => onTargetUrlChange(e.target.value)}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={replaying || !targetUrl.trim()}
                      onClick={() => onReplay(false)}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      Replay original
                    </Button>
                    <Button
                      size="sm"
                      disabled={replaying || !targetUrl.trim()}
                      onClick={() => onReplay(true)}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      {replaying ? "Replaying..." : "Replay modified"}
                    </Button>
                  </div>

                  {/* Save as scenario — show when editor differs from original */}
                  {editorValue !== originalBody && editorValue.trim() && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1.5 text-xs"
                      onClick={() => setSaveScenarioOpen(true)}
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      Save as scenario
                    </Button>
                  )}

                  {/* Inline replay result */}
                  {replayResult && (
                    <div className="rounded-md border border-border bg-secondary/30 px-3 py-2 text-xs">
                      <span className="font-medium">
                        {replayResult.status === "pending"
                          ? "⏳ Pending..."
                          : replayResult.status === "success"
                            ? `✓ ${replayResult.status_code} — ${replayResult.duration_ms}ms`
                            : `✗ Failed${replayResult.error ? `: ${replayResult.error}` : ""}`}
                      </span>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Headers tab */}
              <TabsContent
                value="headers"
                className="flex-1 overflow-y-auto px-4 py-3"
              >
                <div className="rounded-md border border-border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-secondary/30">
                        <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                          Header
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                          Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {selectedEvent.headers &&
                        Object.entries(selectedEvent.headers).map(
                          ([name, values]) => (
                            <tr key={name}>
                              <td className="px-3 py-2 font-mono text-foreground">
                                {name}
                              </td>
                              <td className="px-3 py-2 font-mono text-muted-foreground">
                                {Array.isArray(values)
                                  ? values.join(", ")
                                  : String(values)}
                              </td>
                            </tr>
                          )
                        )}
                    </tbody>
                  </table>
                </div>
              </TabsContent>

              {/* Replays tab */}
              <TabsContent
                value="replays"
                className="flex-1 overflow-y-auto px-4 py-3"
              >
                <ReplayPanel
                  eventId={selectedEvent.id}
                  sseReplays={sseReplays}
                />
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>

      {/* Save scenario dialog */}
      <SaveScenarioDialog
        open={saveScenarioOpen}
        onOpenChange={setSaveScenarioOpen}
        endpointId={endpointId}
        payload={(() => {
          try {
            return JSON.parse(editorValue)
          } catch {
            return {}
          }
        })()}
        onSaved={() => setScenarioKey((k) => k + 1)}
      />
    </div>
  )
}
