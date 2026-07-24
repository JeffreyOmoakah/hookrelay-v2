"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Network, AlertTriangle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TunnelCard } from "@/components/tunnel-card"
import { CLIInstructions } from "@/components/cli-instructions"
import { ReserveSlugModal } from "@/components/reserve-slug-modal"
import { tunnels } from "@/lib/api"
import { useAuth } from "@/hooks/use-auth"
import type { TunnelResponse } from "@/types/api"

export default function TunnelsPage() {
  const { user } = useAuth()
  const [tunnelsList, setTunnelsList] = useState<TunnelResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reserveModalOpen, setReserveModalOpen] = useState(false)
  const [reserveLoading, setReserveLoading] = useState(false)
  const [reserveError, setReserveError] = useState<string | null>(null)

  const isPaidPlan = user?.plan !== "free"

  useEffect(() => {
    loadTunnels()
  }, [])

  const loadTunnels = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await tunnels.list()
      setTunnelsList(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tunnels")
    } finally {
      setLoading(false)
    }
  }

  const handleReserve = async (slug: string) => {
    if (!isPaidPlan) return

    try {
      setReserveLoading(true)
      setReserveError(null)
      await tunnels.reserve({ slug })
      setReserveModalOpen(false)
      await loadTunnels()
    } catch (err) {
      setReserveError(err instanceof Error ? err.message : "Failed to reserve slug")
    } finally {
      setReserveLoading(false)
    }
  }

  const handleRevoke = async (id: string) => {
    if (!confirm("Are you sure? This will permanently revoke this custom slug.")) {
      return
    }

    try {
      await tunnels.revoke(id)
      await loadTunnels()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke tunnel")
    }
  }

  const activeCount = tunnelsList.filter((t) => t.status === "active").length
  const reservedCount = tunnelsList.filter((t) => t.custom).length

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20">
            <Network className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Tunnels
            </h1>
            <p className="text-sm text-muted-foreground">
              Expose local services to the internet
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      {!loading && tunnelsList.length > 0 && (
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground mb-1">Active</p>
            <p className="text-2xl font-bold text-amber-400">{activeCount}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground mb-1">Reserved</p>
            <p className="text-2xl font-bold text-foreground">{reservedCount}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-muted-foreground mb-1">Total</p>
            <p className="text-2xl font-bold text-foreground">{tunnelsList.length}</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          {!isPaidPlan && (
            <div className="flex items-start gap-2 rounded-md border border-amber-500/20 bg-amber-500/5 px-3 py-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-400/80">
                <span className="font-semibold">Free plan:</span> Ephemeral slugs only.{" "}
                <Link href="/settings/billing" className="underline hover:text-amber-400">
                  Upgrade
                </Link>{" "}
                to reserve custom slugs.
              </div>
            </div>
          )}
        </div>
        {isPaidPlan && (
          <Button
            onClick={() => setReserveModalOpen(true)}
            className="gap-2 bg-amber-500 hover:bg-amber-600 text-black"
          >
            <Plus className="h-4 w-4" />
            Reserve Custom Slug
          </Button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-400 mb-3" />
          <p className="text-sm text-red-400 mb-4">{error}</p>
          <Button variant="outline" onClick={loadTunnels}>
            Retry
          </Button>
        </div>
      ) : tunnelsList.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10">
            <Network className="h-8 w-8 text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No tunnels yet
          </h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Use the CLI to create your first tunnel and expose a local service to the internet.
          </p>
          <div className="max-w-2xl mx-auto">
            <CLIInstructions />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr,380px]">
          {/* Tunnel list */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-foreground">
              Your Tunnels
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {tunnelsList.map((tunnel) => (
                <TunnelCard
                  key={tunnel.id}
                  tunnel={tunnel}
                  onRevoke={handleRevoke}
                />
              ))}
            </div>
          </div>

          {/* CLI instructions sidebar */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <h2 className="text-sm font-semibold text-foreground mb-3">
              CLI Setup
            </h2>
            <CLIInstructions />
          </div>
        </div>
      )}

      {/* Reserve modal */}
      <ReserveSlugModal
        open={reserveModalOpen}
        onClose={() => {
          setReserveModalOpen(false)
          setReserveError(null)
        }}
        onReserve={handleReserve}
        loading={reserveLoading}
        error={reserveError}
      />
    </div>
  )
}
