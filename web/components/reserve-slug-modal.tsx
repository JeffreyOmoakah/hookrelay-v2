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
      <div
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-md rounded-lg bg-[var(--canvas)] shadow-level-5">
          <div className="relative flex items-center justify-between border-b border-[var(--hairline)] px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--ink)]">
                Reserve Custom Slug
              </h2>
              <p className="mt-0.5 text-xs text-[var(--body)]">
                Paid plan required
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--body)] hover:text-[var(--ink)] hover:bg-[var(--canvas-soft)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="relative p-6">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="slug"
                  className="block text-sm font-medium text-[var(--ink)] mb-2"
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
                      "w-full rounded-md border bg-[var(--canvas-soft)] px-4 py-2.5 font-mono text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 transition-all",
                      !isValidSlug
                        ? "border-[var(--error)] focus:ring-[var(--error-soft)]"
                        : "border-[var(--hairline)] focus:border-[var(--link)] focus:ring-[var(--link-bg-soft)]"
                    )}
                    disabled={loading}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--mute)] font-mono">
                    {TUNNEL_HOST}/t/
                  </div>
                </div>
                {!isValidSlug && (
                  <p className="mt-1.5 text-xs text-[var(--error)]">
                    Only lowercase letters, numbers, and hyphens
                  </p>
                )}
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-md bg-[var(--error-soft)] px-3 py-2.5">
                  <AlertTriangle className="h-4 w-4 text-[var(--error-deep)] shrink-0 mt-0.5" />
                  <p className="text-xs text-[var(--error-deep)]">{error}</p>
                </div>
              )}

              <div className="rounded-md bg-[var(--warning-soft)] px-3 py-2.5">
                <p className="text-xs text-[var(--warning-deep)]">
                  Custom slugs persist across disconnects and are reserved exclusively for your account.
                </p>
              </div>
            </div>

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
