"use client"

import Link from "next/link"
import { MoreVertical, Trash2, ExternalLink } from "lucide-react"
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
  return `${days}d ago`
}

export function EndpointCard({ endpoint, onDelete }: EndpointCardProps) {
  const captureUrl = `hookrelay.dev/hooks/${endpoint.slug}`

  return (
    <div className="group animate-fade-in-up rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/20">
      {/* Top row: name + menu */}
      <div className="flex items-start justify-between">
        <h3 className="font-semibold text-foreground">{endpoint.name}</h3>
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

      {/* Capture URL */}
      <div className="mt-3 flex items-center gap-1.5 rounded-md bg-secondary/50 px-2.5 py-1.5">
        <code className="flex-1 truncate font-mono text-xs text-muted-foreground">
          {captureUrl}
        </code>
        <CopyButton value={`https://${captureUrl}`} />
      </div>

      {/* Footer: created date + view link */}
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Created {timeAgo(endpoint.created_at)}
        </span>
        <Link
          href={`/endpoints/${endpoint.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View Events
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  )
}
