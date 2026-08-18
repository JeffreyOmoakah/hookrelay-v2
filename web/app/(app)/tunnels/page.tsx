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
import { toast } from "sonner"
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
      toast.success("Tunnel revoked")
      await loadTunnels()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke tunnel")
    }
  }

  const activeCount = tunnelsList.filter((t) => t.status === "active").length
  const reservedCount = tunnelsList.filter((t) => t.custom).length

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--warning-soft)]">
            <Network className="h-5 w-5 text-[var(--warning-deep)]" />
          </div>
          <div>
            <h1 className="display-sm text-[var(--ink)]">
              Tunnels
            </h1>
            <p className="text-body-sm text-[var(--body)]">
              Expose local services to the internet
            </p>
          </div>
        </div>
      </div>

      {!loading && tunnelsList.length > 0 && (
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1 p-4">
            <p className="text-xs text-[var(--mute)] mb-1">Active</p>
            <p className="text-2xl font-bold text-[var(--warning-deep)]">{activeCount}</p>
          </div>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1 p-4">
            <p className="text-xs text-[var(--mute)] mb-1">Reserved</p>
            <p className="text-2xl font-bold text-[var(--ink)]">{reservedCount}</p>
          </div>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1 p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-[var(--mute)] mb-1">Total</p>
            <p className="text-2xl font-bold text-[var(--ink)]">{tunnelsList.length}</p>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <div>
          {!isPaidPlan && (
            <div className="flex items-start gap-2 rounded-md border border-[var(--warning)]/20 bg-[var(--warning-soft)] px-3 py-2.5">
              <AlertTriangle className="h-4 w-4 text-[var(--warning-deep)] shrink-0 mt-0.5" />
              <div className="text-xs text-[var(--warning-deep)]">
                <span className="font-semibold">Free plan:</span> Ephemeral slugs only.{" "}
                <Link href="/settings/billing" className="underline hover:text-[var(--warning-deep)]">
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
            className="gap-2 bg-[var(--warning)] hover:bg-[var(--warning)]/90 text-[var(--ink)]"
          >
            <Plus className="h-4 w-4" />
            Reserve Custom Slug
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--mute)]" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-[var(--error)]/20 bg-[var(--error-soft)] p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[var(--error)] mb-3" />
          <p className="text-body-sm text-[var(--error)] mb-4">{error}</p>
          <Button variant="outline" onClick={loadTunnels}>
            Retry
          </Button>
        </div>
      ) : tunnelsList.length === 0 ? (
        <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-2 p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--warning-soft)]">
            <Network className="h-8 w-8 text-[var(--warning-deep)]" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--ink)] mb-2">
            No tunnels yet
          </h3>
          <p className="text-body-sm text-[var(--body)] mb-6 max-w-md mx-auto">
            Use the CLI to create your first tunnel and expose a local service to the internet.
          </p>
          <div className="max-w-2xl mx-auto">
            <CLIInstructions />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr,380px]">
          <div className="space-y-4">
            <h2 className="text-body-sm font-semibold text-[var(--ink)]">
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

          <div className="lg:sticky lg:top-20 lg:self-start">
            <h2 className="text-body-sm font-semibold text-[var(--ink)] mb-3">
              CLI Setup
            </h2>
            <CLIInstructions />
          </div>
        </div>
      )}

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
