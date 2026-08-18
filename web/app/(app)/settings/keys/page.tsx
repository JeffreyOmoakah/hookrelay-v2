"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, AlertTriangle } from "lucide-react"
import { apiKeys as apiKeysApi } from "@/lib/api"
import { toast } from "sonner"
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

  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")

  const [rawKey, setRawKey] = useState<string | null>(null)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const fetchKeys = useCallback(async () => {
    try {
      setFetchError(null)
      const data = await apiKeysApi.list()
      setKeys(data ?? [])
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Failed to load API keys")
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
      toast.success("API key revoked")
      await fetchKeys()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke key")
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="display-sm text-[var(--ink)]">API Keys</h1>
          <p className="mt-0.5 text-body-sm text-[var(--body)]">
            Manage keys for CI and programmatic access.
          </p>
        </div>
        <Button className="gap-1.5 w-full sm:w-auto" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create new key
        </Button>
      </div>

      {fetchError && (
        <div className="mt-4 rounded-md border border-[var(--error)]/20 bg-[var(--error-soft)] p-4">
          <p className="text-sm text-[var(--error)]">{fetchError}</p>
          <Button onClick={fetchKeys} variant="outline" size="sm" className="mt-2">
            Retry
          </Button>
        </div>
      )}

      <div className="mt-6 hidden sm:block rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--mute)]">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--mute)]">
                Prefix
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--mute)]">
                Last used
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--mute)]">
                Created
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-[var(--mute)]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--hairline)]">
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-body-sm text-[var(--mute)]"
                >
                  Loading...
                </td>
              </tr>
            ) : keys.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-body-sm text-[var(--mute)]"
                >
                  No API keys yet.
                </td>
              </tr>
            ) : (
              keys.map((k) => (
                <tr key={k.id}>
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">{k.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--body)]">
                    {k.prefix}...
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--body)]">
                    {k.last_used ? timeAgo(k.last_used) : "Never"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--body)]">
                    {new Date(k.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-[var(--error)] hover:text-[var(--error)]"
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

      <div className="mt-6 space-y-3 sm:hidden">
        {loading ? (
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1 p-4 text-center text-body-sm text-[var(--mute)]">
            Loading...
          </div>
        ) : keys.length === 0 ? (
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1 p-4 text-center text-body-sm text-[var(--mute)]">
            No API keys yet.
          </div>
        ) : (
          keys.map((k) => (
            <div key={k.id} className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-body-sm truncate text-[var(--ink)]">{k.name}</p>
                  <p className="mt-1 font-mono text-xs text-[var(--body)] truncate">
                    {k.prefix}...
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-2 text-xs text-[var(--error)] hover:text-[var(--error)] shrink-0"
                  onClick={() => onRevoke(k.id)}
                >
                  Revoke
                </Button>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-[var(--body)]">
                <span>Last used: {k.last_used ? timeAgo(k.last_used) : "Never"}</span>
                <span>Created: {new Date(k.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6">
        <h2 className="text-body-sm font-medium text-[var(--mute)]">
          CI Usage
        </h2>
        <div className="mt-2 relative rounded-lg bg-[var(--ink)] p-4">
          <pre className="overflow-x-auto font-mono text-xs text-white/60">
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
            {error && <p className="text-xs text-[var(--error)]">{error}</p>}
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
            <div className="flex items-center gap-2 rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-3">
              <code className="flex-1 break-all font-mono text-sm text-[var(--ink)]">
                {rawKey}
              </code>
              <CopyButton value={rawKey ?? ""} />
            </div>
            <div className="flex items-start gap-2 rounded-md bg-[var(--warning-soft)] border border-[var(--warning)]/20 px-3 py-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning-deep)]" />
              <p className="text-xs text-[var(--warning-deep)]">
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
