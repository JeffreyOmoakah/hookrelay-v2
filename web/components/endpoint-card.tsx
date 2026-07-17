"use client"

import Link from "next/link"
import { MoreVertical, Trash2, ExternalLink, Radio, Clock, Zap } from "lucide-react"
import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { EndpointResponse } from "@/types/api"

interface EndpointCardProps {
  endpoint: EndpointResponse
  onDelete: (id: string) => void
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  )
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

function isRecent(dateStr: string): boolean {
  const hours = (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60)
  return hours < 24
}

export function EndpointCard({ endpoint, onDelete }: EndpointCardProps) {
  const captureUrl = `hookrelay.dev/hooks/${endpoint.slug}`
  const recent = isRecent(endpoint.updated_at)

  return (
    <div className="group relative h-full overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_0_30px_rgba(34,197,94,0.08)]">
      <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

      <div className="absolute top-0 right-0 h-32 w-32 -translate-y-16 translate-x-16 rounded-full bg-gradient-to-br from-primary/5 to-transparent blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="relative p-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`relative flex h-10 w-10 items-center justify-center rounded-lg transition-all ${
              recent ? "bg-primary/10 ring-1 ring-primary/20" : "bg-secondary"
            }`}>
              <Radio className={`h-5 w-5 ${recent ? "text-primary" : "text-muted-foreground"}`} />
              {recent && (
                <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-40" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-primary" />
                </span>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-foreground leading-tight">
                {endpoint.name}
              </h3>
              {recent && (
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-medium text-primary">
                    Active
                  </span>
                </div>
              )}
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:text-foreground"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => onDelete(endpoint.id)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Capture URL */}
        <div className="mt-5 flex items-center gap-2 rounded-lg border border-[#1a1a1a] bg-[#0a0a0a] px-3 py-2.5 transition-colors group-hover:border-primary/20">
          <code className="flex-1 truncate font-mono text-xs text-muted-foreground">
            {captureUrl}
          </code>
          <CopyButton value={`https://${captureUrl}`} />
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3 w-3" />
              <span>{timeAgo(endpoint.updated_at)}</span>
            </div>
          </div>
          <Link
            href={`/endpoints/${endpoint.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-all hover:gap-2"
          >
            <Zap className="h-3 w-3" />
            View Events
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  )
}
