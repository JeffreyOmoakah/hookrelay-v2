"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, Radio, Zap, Shield } from "lucide-react"
import { endpoints as endpointsApi } from "@/lib/api"
import { useAuth } from "@/hooks/use-auth"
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
import { EndpointCard } from "@/components/endpoint-card"
import type { EndpointResponse } from "@/types/api"

const PLAN_LIMITS: Record<string, number> = {
  free: 1,
  builder: 5,
  team: -1, // unlimited
  pro: -1,
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [endpointsList, setEndpointsList] = useState<EndpointResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")

  const fetchEndpoints = useCallback(async () => {
    try {
      const data = await endpointsApi.list()
      setEndpointsList(data ?? [])
    } catch {
      // handled by api.ts 401 redirect
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEndpoints()
  }, [fetchEndpoints])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setCreating(true)
    try {
      await endpointsApi.create({ name: newName.trim() })
      setNewName("")
      setDialogOpen(false)
      await fetchEndpoints()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create endpoint")
    } finally {
      setCreating(false)
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this endpoint? This cannot be undone.")) return
    try {
      await endpointsApi.delete(id)
      await fetchEndpoints()
    } catch {
      // silently fail — could add toast later
    }
  }

  const planLimit = PLAN_LIMITS[user?.plan ?? "free"] ?? 1
  const limitLabel = planLimit === -1 ? "∞" : String(planLimit)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your Endpoints</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Manage your webhook capture URLs
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          New Endpoint
        </Button>
      </div>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Radio className="h-5 w-5 text-primary" />}
          label="TOTAL ENDPOINTS"
          value={`${endpointsList.length}`}
          sub={`of ${limitLabel} on ${user?.plan ?? "free"} plan`}
        />
        <StatCard
          icon={<Shield className="h-5 w-5 text-primary" />}
          label="PLAN"
          value={capitalize(user?.plan ?? "free")}
          sub={`${limitLabel} endpoints · ${user?.plan === "free" ? "7" : user?.plan === "builder" ? "30" : "90"}-day retention`}
        />
        <StatCard
          icon={<Zap className="h-5 w-5 text-primary" />}
          label="NEWEST ENDPOINT"
          value={
            endpointsList.length > 0
              ? endpointsList[0].name
              : "—"
          }
          sub={
            endpointsList.length > 0
              ? new Date(endpointsList[0].created_at).toLocaleDateString()
              : "No endpoints yet"
          }
        />
      </div>

      {/* Endpoint grid or empty state */}
      {loading ? (
        <div className="mt-12 text-center text-sm text-muted-foreground">
          Loading endpoints...
        </div>
      ) : endpointsList.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
            <Radio className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">No endpoints yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first endpoint to start capturing webhooks.
          </p>
          <Button
            className="mt-4 gap-1.5"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Create your first endpoint
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {endpointsList.map((ep) => (
            <EndpointCard
              key={ep.id}
              endpoint={ep}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {/* Create endpoint dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Endpoint</DialogTitle>
            <DialogDescription>
              Create a new webhook capture URL.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="endpoint-name">Name</Label>
              <Input
                id="endpoint-name"
                placeholder="e.g. Stripe Production"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                autoFocus
              />
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creating || !newName.trim()}>
                {creating ? "Creating..." : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  )
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
