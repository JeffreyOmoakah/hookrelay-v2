"use client"

import { useState } from "react"
import { Trash2, ExternalLink, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/copy-button"
import { TunnelStatusBadge } from "@/components/tunnel-status-badge"
import { cn } from "@/lib/utils"
import type { TunnelResponse } from "@/types/api"

interface TunnelCardProps {
  tunnel: TunnelResponse
  onRevoke?: (id: string) => void
}

export function TunnelCard({ tunnel, onRevoke }: TunnelCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const tunnelUrl = `https://tunnel.hookrelay.dev/t/${tunnel.slug}`

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return "Never"
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="group relative overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:border-amber-500/20 hover:-translate-y-0.5">
      {/* Background noise */}
      <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

      {/* Active glow effect */}
      {tunnel.status === "active" && (
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.02] to-transparent pointer-events-none" />
      )}

      <div className="relative p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-mono text-sm font-semibold text-foreground truncate">
                {tunnel.slug}
              </h3>
              {tunnel.custom && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
                  CUSTOM
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <TunnelStatusBadge status={tunnel.status} />
              {tunnel.local_port_hint && (
                <span className="text-xs text-muted-foreground font-mono">
                  :{tunnel.local_port_hint}
                </span>
              )}
            </div>
          </div>

          {/* Actions menu */}
          {tunnel.custom && onRevoke && (
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1 z-20 w-36 rounded-md border border-border bg-[#0a0a0a] shadow-lg">
                    <button
                      className="flex w-full items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                      onClick={() => {
                        onRevoke(tunnel.id)
                        setMenuOpen(false)
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Revoke slug
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Tunnel URL */}
        <div className="mt-4 flex items-center gap-2 rounded-md border border-border/50 bg-[#0a0a0a] px-3 py-2">
          <code className="flex-1 font-mono text-xs text-muted-foreground truncate">
            {tunnelUrl}
          </code>
          <div className="flex items-center gap-1">
            <CopyButton value={tunnelUrl} />
            <a
              href={tunnelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span>
              Connected:{" "}
              <span className="text-foreground font-medium">
                {formatTime(tunnel.last_connected_at)}
              </span>
            </span>
          </div>
          <span>
            Created {formatTime(tunnel.created_at)}
          </span>
        </div>
      </div>
    </div>
  )
}
