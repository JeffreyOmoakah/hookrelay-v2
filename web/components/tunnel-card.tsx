"use client"

import { useState } from "react"
import { Trash2, ExternalLink, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/copy-button"
import { TunnelStatusBadge } from "@/components/tunnel-status-badge"
import { getTunnelUrl } from "@/lib/config"
import type { TunnelResponse } from "@/types/api"

interface TunnelCardProps {
  tunnel: TunnelResponse
  onRevoke?: (id: string) => void
}

export function TunnelCard({ tunnel, onRevoke }: TunnelCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const tunnelUrl = getTunnelUrl(tunnel.slug)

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
    <div className="group relative overflow-hidden rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-2 transition-all duration-300 hover:border-[var(--hairline-strong)] hover:-translate-y-0.5">
      <div className="relative p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-mono text-sm font-semibold text-[var(--ink)] truncate">
                {tunnel.slug}
              </h3>
              {tunnel.custom && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--warning-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--warning-deep)]">
                  CUSTOM
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <TunnelStatusBadge status={tunnel.status} />
              {tunnel.local_port_hint && (
                <span className="text-xs text-[var(--body)] font-mono">
                  :{tunnel.local_port_hint}
                </span>
              )}
            </div>
          </div>

          {tunnel.custom && onRevoke && (
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-[var(--body)] hover:text-[var(--ink)]"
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
                  <div className="absolute right-0 top-full mt-1 z-20 w-36 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-5">
                    <button
                      className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[var(--error)] hover:bg-[var(--error-soft)] transition-colors"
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

        <div className="mt-4 flex items-center gap-2 rounded-md border border-[var(--hairline)] bg-[var(--ink)] px-3 py-2">
          <code className="flex-1 font-mono text-xs text-white/60 truncate">
            {tunnelUrl}
          </code>
          <div className="flex items-center gap-1">
            <CopyButton value={tunnelUrl} />
            <a
              href={tunnelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/60 hover:text-white transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-[var(--body)]">
          <div className="flex items-center gap-3">
            <span>
              Connected:{" "}
              <span className="text-[var(--ink)] font-medium">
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
