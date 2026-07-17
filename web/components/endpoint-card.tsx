"use client"

import Link from "next/link"
import { MoreVertical, Trash2, ExternalLink, Radio } from "lucide-react"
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
    <div className="group relative overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20">
      <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

      <div className="relative p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
              recent ? "bg-primary/10" : "bg-secondary"
            }`}>
              <Radio className={`h-4 w-4 ${recent ? "text-primary" : "text-muted-foreground"}`} />
            </div>
            <div>
              <h3 className="font-semibold text-foreground leading-tight">{endpoint.name}</h3>
              {recent && (
                <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  Active
                </span>
              )}
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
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

        <div className="mt-4 flex items-center gap-1.5 rounded-md border border-[#1a1a1a] bg-[#0a0a0a] px-2.5 py-2">
          <code className="flex-1 truncate font-mono text-xs text-muted-foreground">
            {captureUrl}
          </code>
          <CopyButton value={`https://${captureUrl}`} />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Updated {timeAgo(endpoint.updated_at)}
          </span>
          <Link
            href={`/endpoints/${endpoint.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/80"
          >
            View Events
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  )
}
