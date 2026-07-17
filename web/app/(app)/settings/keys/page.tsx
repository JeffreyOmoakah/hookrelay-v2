"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, AlertTriangle } from "lucide-react"
import { apiKeys as apiKeysApi } from "@/lib/api"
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
import { CopyButton } from "@/components/copy-button"
import type { APIKeyListItem } from "@/types/api"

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

export default function APIKeysPage() {
  const [keys, setKeys] = useState<APIKeyListItem[]>([])
  const [loading, setLoading] = useState(true)

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")

  // Raw key display dialog
  const [rawKey, setRawKey] = useState<string | null>(null)

  const fetchKeys = useCallback(async () => {
    try {
      const data = await apiKeysApi.list()
      setKeys(data ?? [])
    } catch {
      // handled by api.ts
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchKeys()
  }, [fetchKeys])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    setError("")
    try {
      const result = await apiKeysApi.create({ name: newName.trim() })
      setRawKey(result.key)
      setNewName("")
      setCreateOpen(false)
      await fetchKeys()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create key")
    } finally {
      setCreating(false)
    }
  }

  async function onRevoke(id: string) {
    if (!confirm("Revoke this API key? This cannot be undone.")) return
    try {
      await apiKeysApi.revoke(id)
      await fetchKeys()
    } catch {
      // handled by api.ts
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">API Keys</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Manage keys for CI and programmatic access.
          </p>
        </div>
        <Button className="gap-1.5 w-full sm:w-auto" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create new key
        </Button>
      </div>

      {/* Keys table - desktop */}
      <div className="mt-6 hidden sm:block rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Prefix
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Last used
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Created
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-muted-foreground"
                >
                  Loading...
                </td>
              </tr>
            ) : keys.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-muted-foreground"
                >
                  No API keys yet.
                </td>
              </tr>
            ) : (
              keys.map((k) => (
                <tr key={k.id}>
                  <td className="px-4 py-3 font-medium">{k.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {k.prefix}...
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {k.last_used ? timeAgo(k.last_used) : "Never"}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(k.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-destructive hover:text-destructive"
                      onClick={() => onRevoke(k.id)}
                    >
                      Revoke
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Keys cards - mobile */}
      <div className="mt-6 space-y-3 sm:hidden">
        {loading ? (
          <div className="rounded-lg border border-border bg-card p-4 text-center text-sm text-muted-foreground">
            Loading...
          </div>
        ) : keys.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-4 text-center text-sm text-muted-foreground">
            No API keys yet.
          </div>
        ) : (
          keys.map((k) => (
            <div key={k.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{k.name}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground truncate">
                    {k.prefix}...
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-2 text-xs text-destructive hover:text-destructive shrink-0"
                  onClick={() => onRevoke(k.id)}
                >
                  Revoke
                </Button>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <span>Last used: {k.last_used ? timeAgo(k.last_used) : "Never"}</span>
                <span>Created: {new Date(k.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CI usage snippet */}
      <div className="mt-6">
        <h2 className="text-sm font-medium text-muted-foreground">
          CI Usage
        </h2>
        <div className="mt-2 relative rounded-lg border border-border bg-card p-4">
          <pre className="overflow-x-auto font-mono text-xs text-muted-foreground">
{`curl -X POST https://hookrelay.dev/api/v1/endpoints/{id}/run-all \\
  -H "Authorization: Bearer <your-key>" \\
  -d '{"target_url": "https://staging.myapp.com"}'`}
          </pre>
          <CopyButton
            value={`curl -X POST https://hookrelay.dev/api/v1/endpoints/{id}/run-all \\\n  -H "Authorization: Bearer <your-key>" \\\n  -d '{"target_url": "https://staging.myapp.com"}'`}
            className="absolute top-2 right-2"
          />
        </div>
      </div>

      {/* Create key dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create API Key</DialogTitle>
            <DialogDescription>
              Create a new key for CI or programmatic access.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Name</Label>
              <Input
                placeholder="e.g. CI Pipeline"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                autoFocus
              />
            </div>
            {error && <p className="text-xs text-destructive">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={creating || !newName.trim()}
              >
                {creating ? "Creating..." : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Raw key display dialog */}
      <Dialog
        open={rawKey !== null}
        onOpenChange={(open) => {
          if (!open) setRawKey(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copy your API key</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-3">
              <code className="flex-1 break-all font-mono text-sm">
                {rawKey}
              </code>
              <CopyButton value={rawKey ?? ""} />
            </div>
            <div className="flex items-start gap-2 rounded-md bg-yellow-500/10 border border-yellow-500/20 px-3 py-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
              <p className="text-xs text-yellow-400">
                This key will only be shown once. Copy it now.
              </p>
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setRawKey(null)}>
                Done
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
