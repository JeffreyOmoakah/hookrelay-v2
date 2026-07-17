"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, Radio, Zap, Shield, Activity, Search, ArrowUpRight, Webhook } from "lucide-react"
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
  const [searchQuery, setSearchQuery] = useState("")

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
  const retention = RETENTION_DAYS[plan] ?? 7
  const usageRatio = planLimit === -1 ? 0 : endpointsList.length / planLimit

  const filteredEndpoints = endpointsList.filter((ep) =>
    ep.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ep.slug.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="relative">
      <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

      <div className="relative">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome back{user?.name ? `, ${user.name}` : ""}. Here&apos;s what&apos;s happening.
            </p>
          </div>
          <Button
            onClick={() => setDialogOpen(true)}
            className="gap-1.5 h-10 px-5 w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            New Endpoint
          </Button>
        </div>

        {/* Hero Stats Section */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Large Primary Stat */}
          <div className="lg:col-span-7">
            <div className="relative h-full overflow-hidden rounded-xl border border-border bg-card p-4 sm:p-6 transition-all hover:border-primary/20">
              <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />
              <div className="absolute top-0 right-0 h-40 w-40 -translate-y-16 translate-x-16 rounded-full bg-gradient-to-br from-green-500/10 to-transparent blur-2xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-green-500/10">
                    <Radio className="h-5 w-5 sm:h-6 sm:w-6 text-green-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-medium text-green-400">Active</span>
                  </div>
                </div>

                <div className="mt-4 sm:mt-6">
                  <p className="text-4xl sm:text-5xl font-bold tracking-tight">
                    {endpointsList.length}
                  </p>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    Active Endpoints
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground/70">
                    {planLimit === -1 ? "Unlimited" : `${endpointsList.length} of ${planLimit}`} on {capitalize(plan)} plan
                  </p>
                </div>

                {planLimit !== -1 && (
                  <div className="mt-4 sm:mt-6">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>Usage</span>
                      <span>{Math.round(usageRatio * 100)}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-green-500/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-500"
                        style={{ width: `${Math.min(usageRatio * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Shield className="h-3.5 w-3.5" />
                    <span>{retention}-day retention</span>
                  </div>
                  <div className="hidden sm:block h-1 w-1 rounded-full bg-border" />
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Zap className="h-3.5 w-3.5" />
                    <span>Instant capture</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Stats */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
            <div className="relative overflow-hidden rounded-xl border border-border bg-card p-4 sm:p-5 transition-all hover:border-cyan-500/20">
              <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />
              <div className="absolute top-0 right-0 h-32 w-32 -translate-y-12 translate-x-12 rounded-full bg-gradient-to-br from-cyan-500/10 to-transparent blur-2xl" />

              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10">
                  <Activity className="h-5 w-5 text-cyan-400" />
                </div>
                <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                  {endpointsList.length > 0 ? "Live" : "—"}
                </p>
                <p className="mt-0.5 text-xs font-medium text-cyan-400/80 uppercase tracking-wider">
                  Status
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Real-time webhook streaming
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-border bg-card p-4 sm:p-5 transition-all hover:border-violet-500/20">
              <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />
              <div className="absolute top-0 right-0 h-32 w-32 -translate-y-12 translate-x-12 rounded-full bg-gradient-to-br from-violet-500/10 to-transparent blur-2xl" />

              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                  <Webhook className="h-5 w-5 text-violet-400" />
                </div>
                <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold tracking-tight truncate">
                  {endpointsList.length > 0
                    ? endpointsList[0].name
                    : "—"}
                </p>
                <p className="mt-0.5 text-xs font-medium text-violet-400/80 uppercase tracking-wider">
                  Latest Endpoint
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {endpointsList.length > 0
                    ? `Created ${timeAgo(endpointsList[0].created_at)}`
                    : "No endpoints yet"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Endpoints Section */}
        <div className="mt-6 sm:mt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <h2 className="text-lg font-semibold">Your Endpoints</h2>
            {endpointsList.length > 0 && (
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                <Input
                  placeholder="Search endpoints..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 w-full sm:w-64 bg-card border-border"
                />
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-primary/5 blur-xl" />
                <div className="relative h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Loading endpoints...
              </p>
            </div>
          ) : endpointsList.length === 0 ? (
            <EmptyState onCreate={() => setDialogOpen(true)} />
          ) : filteredEndpoints.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Search className="h-10 w-10 text-muted-foreground/30" />
              <p className="mt-4 text-sm font-medium text-muted-foreground">
                No endpoints found
              </p>
              <p className="mt-1 text-xs text-muted-foreground/60">
                Try a different search term
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredEndpoints.map((ep, i) => (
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
        </div>
      </div>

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
              <div className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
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

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="relative mt-8 overflow-hidden rounded-xl border border-border bg-card p-6 sm:p-12">
      <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-gradient-to-b from-primary/10 to-transparent blur-3xl" />

      <div className="relative flex flex-col items-center justify-center py-4 sm:py-8">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/5 blur-2xl" />
          <div className="relative flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center rounded-2xl sm:rounded-3xl border border-border bg-card">
            <Radio className="h-7 w-7 sm:h-10 sm:w-10 text-muted-foreground/40" />
          </div>
          <div className="absolute -right-1.5 -top-1.5 sm:-right-2 sm:-top-2 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-primary/10 ring-2 ring-background">
            <Activity className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
          </div>
        </div>

        <h2 className="mt-6 sm:mt-8 text-lg sm:text-xl font-semibold">No endpoints yet</h2>
        <p className="mt-2 max-w-md text-center text-sm text-muted-foreground leading-relaxed">
          Create your first endpoint to start capturing webhooks. You&apos;ll get an instant URL to receive incoming requests.
        </p>

        <div className="mt-6 sm:mt-8 w-full max-w-xs sm:max-w-none">
          <div className="flex items-center gap-2 sm:gap-3 rounded-lg border border-dashed border-border bg-secondary/20 px-3 sm:px-5 py-2.5 sm:py-3">
            <code className="font-mono text-xs sm:text-sm text-muted-foreground truncate">
              hookrelay.dev/hooks/your-slug-here
            </code>
            <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4 shrink-0 text-muted-foreground/50" />
          </div>
        </div>

        <Button
          className="mt-6 sm:mt-8 gap-2 h-10 sm:h-11 px-5 sm:px-6 w-full sm:w-auto"
          onClick={onCreate}
        >
          <Plus className="h-4 w-4" />
          Create your first endpoint
        </Button>
      </div>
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
