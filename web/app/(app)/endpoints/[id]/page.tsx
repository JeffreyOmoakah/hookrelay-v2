"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { endpoints as endpointsApi, replays as replaysApi } from "@/lib/api"
import { useSSE } from "@/lib/sse"
import { useEvents } from "@/hooks/use-events"
import { isValidUrl } from "@/lib/validate-url"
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
import { Inbox, Send, FlaskConical, ArrowRight, ArrowLeft, Radio, AlertTriangle } from "lucide-react"
import type { EndpointResponse, EventResponse, ReplayResponse } from "@/types/api"

const TARGET_URL_KEY = "hookrelay:target_url"

export default function EndpointViewPage() {
  const params = useParams<{ id: string }>()
  const endpointId = params.id

  const [endpoint, setEndpoint] = useState<EndpointResponse | null>(null)
  const [endpointError, setEndpointError] = useState(false)
  const { events, loading, hasMore, loadMore, connected } = useEvents(endpointId)
  const [selectedEvent, setSelectedEvent] = useState<EventResponse | null>(null)
  const [editorValue, setEditorValue] = useState("")
  const [targetUrl, setTargetUrl] = useState("")
  const [urlError, setUrlError] = useState("")
  const [replaying, setReplaying] = useState(false)
  const [replayResult, setReplayResult] = useState<ReplayResponse | null>(null)
  const [sseReplays, setSseReplays] = useState<ReplayResponse[]>([])
  const [saveScenarioOpen, setSaveScenarioOpen] = useState(false)
  const [scenarioKey, setScenarioKey] = useState(0)
  const [originalBody, setOriginalBody] = useState("")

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
      setReplayResult((prev) =>
        prev && prev.id === replay.id ? replay : prev
      )
    },
  })

  useEffect(() => {
    setEndpoint(null)
    setEndpointError(false)
    endpointsApi.get(endpointId)
      .then(setEndpoint)
      .catch(() => setEndpointError(true))
  }, [endpointId])

  useEffect(() => {
    const saved = localStorage.getItem(TARGET_URL_KEY)
    if (saved) setTargetUrl(saved)
  }, [])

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

  const onTargetUrlChange = useCallback((val: string) => {
    setTargetUrl(val)
    localStorage.setItem(TARGET_URL_KEY, val)
    if (val.trim() && !isValidUrl(val)) {
      setUrlError("Enter a valid HTTP or HTTPS URL")
    } else {
      setUrlError("")
    }
  }, [])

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
    } finally {
      setReplaying(false)
    }
  }

  const captureUrl = endpoint ? `hookrelay.dev/hooks/${endpoint.slug}` : ""

  if (endpointError) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5">
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            Endpoint not found
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This endpoint doesn&apos;t exist or you don&apos;t have access to it.
          </p>
          <Link href="/dashboard">
            <Button variant="outline" className="mt-4">
              Go to dashboard
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col lg:flex-row overflow-hidden">
      {/* Left panel — Event feed */}
      <div className={`flex flex-col border-r border-border ${
        selectedEvent ? "hidden lg:flex lg:w-[40%] lg:min-w-[300px]" : "flex-1 lg:flex-none lg:w-[40%] lg:min-w-[300px]"
      }`}>
        {/* Panel header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <LiveIndicator connected={connected} />
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/40">
            {events.length} event{events.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Endpoint URL bar */}
        {endpoint && (
          <div className="flex items-center gap-2 border-b border-border bg-[#0c0c0c] px-4 py-2.5">
            <Radio className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />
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
            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="mt-3 text-sm text-muted-foreground">
                Loading events...
              </p>
            </div>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-primary/5 blur-xl" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-card">
                  <Inbox className="h-6 w-6 text-muted-foreground/50" />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-muted-foreground">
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

      {/* Right panel — Event detail */}
      <div className={`flex flex-col overflow-hidden ${
        selectedEvent ? "flex-1" : "hidden lg:flex lg:flex-1"
      }`}>
        {!selectedEvent ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card">
                <ArrowRight className="h-6 w-6 rotate-180 text-muted-foreground/30" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Select an event to inspect
              </p>
              <p className="mt-1 text-xs text-muted-foreground/50">
                Click any event in the feed on the left
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Event header */}
            <div className="flex items-center gap-3 border-b border-border px-4 py-3 lg:px-5 lg:py-3.5">
              <button
                onClick={() => setSelectedEvent(null)}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors lg:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <MethodBadge method={selectedEvent.method} />
              <span className="hidden sm:inline text-sm text-muted-foreground">
                {new Date(selectedEvent.received_at).toLocaleString()}
              </span>
              <span className="sm:hidden text-xs text-muted-foreground">
                {new Date(selectedEvent.received_at).toLocaleDateString()}
              </span>
              <span className="ml-auto hidden sm:inline font-mono text-[10px] text-muted-foreground/40">
                {selectedEvent.id.slice(0, 8)}...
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
                    {urlError && (
                      <p className="text-xs text-red-400">{urlError}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={replaying || !targetUrl.trim() || !!urlError}
                      onClick={() => onReplay(false)}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      Replay original
                    </Button>
                    <Button
                      size="sm"
                      disabled={replaying || !targetUrl.trim() || !!urlError}
                      onClick={() => onReplay(true)}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      {replaying ? "Replaying..." : "Replay modified"}
                    </Button>
                  </div>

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

                  {/* Animated replay result */}
                  {replayResult && (
                    <ReplayResultInline result={replayResult} />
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

function ReplayResultInline({ result }: { result: ReplayResponse }) {
  const isPending = result.status === "pending"
  const isSuccess = result.status === "success"
  const isFailed = result.status === "failed" || result.status === "timeout"

  const styles = {
    pending: "border-yellow-500/20 bg-yellow-500/5 text-yellow-400",
    success: "border-green-500/20 bg-green-500/5 text-green-400",
    failed: "border-red-500/20 bg-red-500/5 text-red-400",
  }

  const style = isPending
    ? styles.pending
    : isSuccess
      ? styles.success
      : styles.failed

  return (
    <div
      className={`animate-fade-in rounded-md border px-3 py-2.5 ${style}`}
    >
      <div className="flex items-center gap-2">
        {isPending && (
          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {isSuccess && <span className="text-sm font-bold">✓</span>}
        {isFailed && <span className="text-sm font-bold">✗</span>}

        <span className="text-xs font-medium">
          {isPending
            ? "Pending..."
            : isSuccess
              ? `${result.status_code} — ${result.duration_ms}ms`
              : `Failed${result.error ? `: ${result.error}` : ""}`}
        </span>
      </div>
    </div>
  )
}
