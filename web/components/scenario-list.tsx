"use client"

import { useEffect, useState, useCallback } from "react"
import { ChevronDown, ChevronRight, Play, Trash2, FlaskConical } from "lucide-react"
import { scenarios as scenariosApi } from "@/lib/api"
import { isValidUrl } from "@/lib/validate-url"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { StatusBadge } from "@/components/status-badge"
import type {
  ScenarioResponse,
  ScenarioRunResult,
  BulkRunResult,
} from "@/types/api"

interface ScenarioListProps {
  endpointId: string
}

export function ScenarioList({ endpointId }: ScenarioListProps) {
  const [scenariosList, setScenariosList] = useState<ScenarioResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState(false)

  const [runTargetUrl, setRunTargetUrl] = useState("")
  const [runUrlError, setRunUrlError] = useState("")
  const [runDialogId, setRunDialogId] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [runResult, setRunResult] = useState<ScenarioRunResult | null>(null)
  const [runError, setRunError] = useState<string | null>(null)

  const [runAllOpen, setRunAllOpen] = useState(false)
  const [runAllTargetUrl, setRunAllTargetUrl] = useState("")
  const [runAllUrlError, setRunAllUrlError] = useState("")
  const [runningAll, setRunningAll] = useState(false)
  const [bulkResult, setBulkResult] = useState<BulkRunResult | null>(null)

  const fetchScenarios = useCallback(async () => {
    try {
      setError(null)
      const data = await scenariosApi.list(endpointId)
      setScenariosList(data ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load scenarios")
    } finally {
      setLoading(false)
    }
  }, [endpointId])

  useEffect(() => {
    fetchScenarios()
  }, [fetchScenarios])

  async function onRunSingle(scenarioId: string) {
    if (!runTargetUrl.trim()) return
    setRunning(true)
    setRunResult(null)
    setRunError(null)
    try {
      const result = await scenariosApi.run(scenarioId, {
        target_url: runTargetUrl.trim(),
      })
      setRunResult(result)
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Run failed")
    } finally {
      setRunning(false)
    }
  }

  async function onRunAll() {
    if (!runAllTargetUrl.trim()) return
    setRunningAll(true)
    setBulkResult(null)
    try {
      const result = await scenariosApi.runAll(endpointId, {
        target_url: runAllTargetUrl.trim(),
      })
      setBulkResult(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run all scenarios")
    } finally {
      setRunningAll(false)
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this scenario?")) return
    try {
      await scenariosApi.delete(id)
      toast.success("Scenario deleted")
      await fetchScenarios()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete scenario")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--ink)] border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="border-t border-[var(--hairline)]">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--body)] hover:text-[var(--ink)] transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" />
        )}
        Test Scenarios ({scenariosList.length})
      </button>

      {!collapsed && (
        <div className="px-4 pb-3">
          {error && (
            <div className="mb-2 rounded-md border border-[var(--error)]/20 bg-[var(--error-soft)] px-3 py-2 text-xs text-[var(--error)]">
              {error}
            </div>
          )}
          {scenariosList.length === 0 ? (
            <p className="py-3 text-center text-xs text-[var(--body)]">
              No scenarios saved yet.
            </p>
          ) : (
            <>
              <div className="mb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full gap-1.5 text-xs"
                  onClick={() => {
                    setBulkResult(null)
                    setRunAllOpen(true)
                  }}
                >
                  <Play className="h-3 w-3" />
                  Run All ({scenariosList.length})
                </Button>
              </div>

              <div className="space-y-1">
                {scenariosList.map((sc) => (
                  <div
                    key={sc.id}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-[var(--canvas-soft)]"
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-[var(--body)]" />
                    <span className="flex-1 truncate text-xs text-[var(--ink)]">
                      {sc.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => {
                        setRunResult(null)
                        setRunDialogId(sc.id)
                      }}
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-[var(--body)] hover:text-[var(--error)]"
                      onClick={() => onDelete(sc.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <Dialog
        open={runDialogId !== null}
        onOpenChange={(open) => {
          if (!open) setRunDialogId(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Run Scenario</DialogTitle>
            <DialogDescription>
              Send this scenario to a target URL.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Target URL</Label>
              <Input
                placeholder="https://localhost:3001/webhooks"
                value={runTargetUrl}
                onChange={(e) => {
                  const val = e.target.value
                  setRunTargetUrl(val)
                  if (val.trim() && !isValidUrl(val)) {
                    setRunUrlError("Enter a valid HTTP or HTTPS URL")
                  } else {
                    setRunUrlError("")
                  }
                }}
              />
              {runUrlError && (
                <p className="text-xs text-[var(--error)]">{runUrlError}</p>
              )}
            </div>
            <Button
              size="sm"
              disabled={running || !runTargetUrl.trim() || !!runUrlError}
              onClick={() => runDialogId && onRunSingle(runDialogId)}
              className="w-full"
            >
              {running ? "Running..." : "Run"}
            </Button>
            {runError && (
              <p className="text-xs text-[var(--error)]">{runError}</p>
            )}
            {runResult && (
              <div className="rounded-md border border-[var(--hairline)] bg-[var(--canvas-soft)] px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <StatusBadge
                    status={runResult.passed ? "success" : "failed"}
                  />
                  <span className="font-mono text-[var(--ink)]">{runResult.status_code}</span>
                  <span className="text-[var(--body)]">{runResult.duration_ms}ms</span>
                </div>
                {runResult.error && (
                  <p className="mt-1 text-[var(--error)]">{runResult.error}</p>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={runAllOpen} onOpenChange={setRunAllOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Run All Scenarios</DialogTitle>
            <DialogDescription>
              Run all {scenariosList.length} scenarios against a target.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Target URL</Label>
              <Input
                placeholder="https://staging.myapp.com/webhooks"
                value={runAllTargetUrl}
                onChange={(e) => {
                  const val = e.target.value
                  setRunAllTargetUrl(val)
                  if (val.trim() && !isValidUrl(val)) {
                    setRunAllUrlError("Enter a valid HTTP or HTTPS URL")
                  } else {
                    setRunAllUrlError("")
                  }
                }}
              />
              {runAllUrlError && (
                <p className="text-xs text-[var(--error)]">{runAllUrlError}</p>
              )}
            </div>
            <Button
              size="sm"
              disabled={runningAll || !runAllTargetUrl.trim() || !!runAllUrlError}
              onClick={onRunAll}
              className="w-full"
            >
              {runningAll ? "Running..." : "Run All"}
            </Button>
            {bulkResult && (
              <div className="space-y-2">
                <div className="rounded-md border border-[var(--hairline)] bg-[var(--canvas-soft)] px-3 py-2 text-xs font-medium text-[var(--ink)]">
                  {bulkResult.summary.passed}/{bulkResult.summary.total} passed
                </div>
                {bulkResult.results.map((r) => (
                  <div
                    key={r.scenario_id}
                    className="flex items-center gap-2 text-xs"
                  >
                    <StatusBadge
                      status={r.passed ? "success" : "failed"}
                    />
                    <span className="flex-1 truncate text-[var(--ink)]">{r.name}</span>
                    <span className="font-mono text-[var(--ink)]">{r.status_code}</span>
                    <span className="text-[var(--body)]">
                      {r.duration_ms}ms
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface SaveScenarioDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  endpointId: string
  payload: Record<string, unknown>
  onSaved: () => void
}

export function SaveScenarioDialog({
  open,
  onOpenChange,
  endpointId,
  payload,
  onSaved,
}: SaveScenarioDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      await scenariosApi.create({
        endpoint_id: endpointId,
        name: name.trim(),
        description: description.trim() || undefined,
        payload,
      })
      setName("")
      setDescription("")
      onOpenChange(false)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save scenario")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save as Scenario</DialogTitle>
          <DialogDescription>
            Save the current payload as a reusable test scenario.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Name</Label>
            <Input
              placeholder="e.g. payment.failed edge case"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description (optional)</Label>
            <Input
              placeholder="What does this scenario test?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-[var(--error)]">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving || !name.trim()}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
