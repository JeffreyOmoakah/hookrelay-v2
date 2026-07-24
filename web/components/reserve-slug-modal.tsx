"use client"

import { useState } from "react"
import { X, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { TUNNEL_HOST } from "@/lib/config"

interface ReserveSlugModalProps {
  open: boolean
  onClose: () => void
  onReserve: (slug: string) => void
  loading?: boolean
  error?: string | null
}

export function ReserveSlugModal({
  open,
  onClose,
  onReserve,
  loading,
  error,
}: ReserveSlugModalProps) {
  const [slug, setSlug] = useState("")

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (slug.trim()) {
      onReserve(slug.trim())
    }
  }

  const isValidSlug = /^[a-z0-9-]+$/.test(slug) || slug === ""

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-md rounded-lg border border-border bg-card shadow-2xl">
          {/* Background effects */}
          <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none rounded-lg" />

          {/* Header */}
          <div className="relative flex items-center justify-between border-b border-border/50 px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Reserve Custom Slug
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Paid plan required
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-[#1a1a1a] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit} className="relative p-6">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="slug"
                  className="block text-sm font-medium text-foreground mb-2"
                >
                  Custom Slug
                </label>
                <div className="relative">
                  <input
                    id="slug"
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    placeholder="my-app"
                    className={cn(
                      "w-full rounded-md border bg-[#0a0a0a] px-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 transition-all",
                      !isValidSlug
                        ? "border-red-500/50 focus:ring-red-500/20"
                        : "border-border focus:border-amber-500/50 focus:ring-amber-500/20"
                    )}
                    disabled={loading}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground/50 font-mono">
                    {TUNNEL_HOST}/t/
                  </div>
                </div>
                {!isValidSlug && (
                  <p className="mt-1.5 text-xs text-red-400">
                    Only lowercase letters, numbers, and hyphens
                  </p>
                )}
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2.5">
                  <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-400">{error}</p>
                </div>
              )}

              <div className="rounded-md border border-amber-500/20 bg-amber-500/5 px-3 py-2.5">
                <p className="text-xs text-amber-400/80">
                  Custom slugs persist across disconnects and are reserved exclusively for your account.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!slug.trim() || !isValidSlug || loading}
                className="gap-2"
              >
                {loading ? (
                  <>
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Reserving...
                  </>
                ) : (
                  "Reserve Slug"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
