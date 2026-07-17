"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, Radio, Zap, Shield, Activity, ArrowUpRight } from "lucide-react"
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
  team: -1,
  pro: -1,
}

const RETENTION_DAYS: Record<string, number> = {
  free: 7,
  builder: 30,
  team: 90,
  pro: 365,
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
    }
  }

  const plan = user?.plan ?? "free"
  const planLimit = PLAN_LIMITS[plan] ?? 1
  const limitLabel = planLimit === -1 ? "∞" : String(planLimit)
  const retention = RETENTION_DAYS[plan] ?? 7
  const usageRatio = planLimit === -1 ? 0 : endpointsList.length / planLimit

  return (
    <div>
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

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Radio className="h-5 w-5" />}
          accent="green"
          label="ENDPOINTS"
          value={`${endpointsList.length}`}
          sub={`of ${limitLabel} available`}
          progress={planLimit === -1 ? undefined : usageRatio}
        />
        <StatCard
          icon={<Shield className="h-5 w-5" />}
          accent="cyan"
          label="PLAN"
          value={capitalize(plan)}
          sub={`${retention}-day retention`}
        />
        <StatCard
          icon={<Zap className="h-5 w-5" />}
          accent="violet"
          label="LATEST"
          value={
            endpointsList.length > 0
              ? endpointsList[0].name
              : "—"
          }
          sub={
            endpointsList.length > 0
              ? `Created ${timeAgo(endpointsList[0].created_at)}`
              : "No endpoints yet"
          }
        />
      </div>

      {loading ? (
        <div className="mt-12 flex flex-col items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="mt-3 text-sm text-muted-foreground">
            Loading endpoints...
          </p>
        </div>
      ) : endpointsList.length === 0 ? (
        <EmptyState onCreate={() => setDialogOpen(true)} />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {endpointsList.map((ep, i) => (
            <div
              key={ep.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <EndpointCard
                endpoint={ep}
                onDelete={onDelete}
              />
            </div>
          ))}
        </div>
      )}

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
  accent,
  label,
  value,
  sub,
  progress,
}: {
  icon: React.ReactNode
  accent: "green" | "cyan" | "violet"
  label: string
  value: string
  sub: string
  progress?: number
}) {
  const accentStyles = {
    green: {
      icon: "bg-green-500/10 text-green-400",
      bar: "bg-green-500",
      barTrack: "bg-green-500/10",
    },
    cyan: {
      icon: "bg-cyan-500/10 text-cyan-400",
      bar: "bg-cyan-500",
      barTrack: "bg-cyan-500/10",
    },
    violet: {
      icon: "bg-violet-500/10 text-violet-400",
      bar: "bg-violet-500",
      barTrack: "bg-violet-500/10",
    },
  }

  const s = accentStyles[accent]

  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-card p-4 transition-colors hover:border-[#2a2a2a]">
      <div className="absolute top-0 right-0 h-24 w-24 -translate-y-8 translate-x-8 rounded-full bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />

      <div className="flex items-start justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-md ${s.icon}`}>
          {icon}
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
        {label}
      </p>
      <p className="mt-1.5 text-xs text-muted-foreground">{sub}</p>

      {progress !== undefined && (
        <div className={`mt-3 h-1 w-full overflow-hidden rounded-full ${s.barTrack}`}>
          <div
            className={`h-full rounded-full transition-all duration-500 ${s.bar}`}
            style={{ width: `${Math.min(progress * 100, 100)}%` }}
          />
        </div>
      )}
    </div>
  )
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="mt-16 flex flex-col items-center justify-center py-16">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-primary/5 blur-2xl" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-card">
          <Radio className="h-9 w-9 text-muted-foreground/50" />
        </div>
        <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
          <Activity className="h-3 w-3 text-primary" />
        </div>
      </div>

      <h2 className="mt-6 text-lg font-semibold">No endpoints yet</h2>
      <p className="mt-1.5 max-w-xs text-center text-sm text-muted-foreground">
        Create your first endpoint to start capturing webhooks. You&apos;ll get an instant URL.
      </p>

      <div className="mt-6 flex items-center gap-2 rounded-lg border border-dashed border-border bg-secondary/20 px-4 py-2.5">
        <code className="font-mono text-xs text-muted-foreground">
          hookrelay.dev/hooks/your-slug-here
        </code>
        <ArrowUpRight className="h-3 w-3 text-muted-foreground/50" />
      </div>

      <Button
        className="mt-6 gap-1.5"
        onClick={onCreate}
      >
        <Plus className="h-4 w-4" />
        Create your first endpoint
      </Button>
    </div>
  )
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return "just now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
