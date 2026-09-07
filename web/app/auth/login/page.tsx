"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { auth } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Radio } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    auth.me().then(() => router.replace("/dashboard")).catch(() => {})
  }, [router])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      await auth.login({ email, password })
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--canvas-soft)] px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="mx-auto mb-4 flex size-12 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-1 transition-colors hover:border-[var(--hairline-strong)]"
            aria-label="Back to homepage"
          >
            <Radio className="size-5 text-[var(--ink)]" />
          </Link>
          <h1 className="display-sm text-[var(--ink)]">Welcome back.</h1>
          <p className="mt-1 text-body-sm text-[var(--body)]">
            Sign in to your HookRelay account.
          </p>
        </div>

        <div className="rounded-lg bg-[var(--canvas)] p-6 shadow-level-3">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="rounded-sm border border-[var(--error)]/20 bg-[var(--error-soft)] px-3 py-2 text-body-sm text-[var(--error)]">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-body-sm text-[var(--body)]">
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="text-[var(--link)] hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
