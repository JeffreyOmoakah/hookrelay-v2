"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Radio,
  Key,
  CreditCard,
  LogOut,
  Menu,
  X,
  Shield,
  BookOpen,
  Network,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth, AuthProvider } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Toaster } from "sonner"
import { ErrorBoundary } from "@/components/error-boundary"
import { useState } from "react"

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Tunnels", href: "/tunnels", icon: Network },
  { label: "Documentation", href: "/docs", icon: BookOpen },
]

const SETTINGS_ITEMS = [
  { label: "API Keys", href: "/settings/keys", icon: Key },
  { label: "Billing", href: "/settings/billing", icon: CreditCard },
]

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <AppShell>{children}</AppShell>
      </ErrorBoundary>
      <Toaster theme="light" position="bottom-right" />
    </AuthProvider>
  )
}

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, loading, networkError, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--canvas-soft)]">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-[var(--ink)] border-t-transparent" />
          <p className="text-body-sm text-[var(--mute)]">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[var(--canvas-soft)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col border-r border-[var(--hairline)] bg-[var(--canvas)] transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center px-5 border-b border-[var(--hairline)]">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <Radio className="size-5 text-[var(--ink)]" />
            <div>
              <span className="text-body-sm-strong tracking-tight">HookRelay</span>
              <p className="caption-mono text-[var(--mute)]">Webhook QA</p>
            </div>
          </Link>
          <button
            className="ml-auto lg:hidden text-[var(--mute)] hover:text-[var(--ink)] transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="size-5" />
          </button>
        </div>

        {user && (
          <div className="px-4 py-4">
            <div className="rounded-md bg-[var(--canvas-soft)] p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-body-sm-strong text-[var(--ink)]">
                    {user.name}
                  </p>
                  <p className="mt-0.5 caption text-[var(--mute)] truncate max-w-[140px]">
                    {user.email}
                  </p>
                </div>
                <div className="flex size-8 items-center justify-center rounded-full bg-[var(--ink)] text-caption font-semibold text-[var(--canvas)]">
                  {user.name?.charAt(0)?.toUpperCase() ?? "?"}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <Shield className="size-3 text-[var(--ink)]" />
                  <span className="caption-mono uppercase font-medium text-[var(--ink)]">
                    {user.plan}
                  </span>
                </div>
                <div className="size-1 rounded-full bg-[var(--hairline)]" />
                <span className="caption text-[var(--mute)]">
                  {user.plan === "free" ? "7d" : user.plan === "builder" ? "30d" : "90d"} retention
                </span>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 px-3">
          <div className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-sm px-3 py-2 text-body-sm transition-all duration-200",
                    active
                      ? "bg-[var(--canvas-soft)] text-[var(--ink)]"
                      : "text-[var(--body)] hover:bg-[var(--canvas-soft)] hover:text-[var(--ink)]"
                  )}
                >
                  {active && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[2px] rounded-full bg-[var(--ink)]" />
                  )}
                  <item.icon className="size-4" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>

          <Separator className="my-4" />

          <div className="mb-2 px-3">
            <p className="caption-mono uppercase text-[var(--mute)]">
              Settings
            </p>
          </div>

          <div className="space-y-0.5">
            {SETTINGS_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-sm px-3 py-2 text-body-sm transition-all duration-200",
                    active
                      ? "bg-[var(--canvas-soft)] text-[var(--ink)]"
                      : "text-[var(--body)] hover:bg-[var(--canvas-soft)] hover:text-[var(--ink)]"
                  )}
                >
                  {active && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[2px] rounded-full bg-[var(--ink)]" />
                  )}
                  <item.icon className="size-4" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </nav>

        <div className="border-t border-[var(--hairline)] p-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-[var(--body)] hover:text-[var(--ink)]"
            onClick={logout}
          >
            <LogOut className="size-4" />
            <span className="text-body-sm">Sign out</span>
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-[var(--hairline)] bg-[var(--canvas)] px-6">
          <button
            className="mr-4 lg:hidden text-[var(--body)] hover:text-[var(--ink)] transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <div className="flex-1" />
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-body-sm text-[var(--body)]">
                {user.name}
              </span>
              <div className="flex size-8 items-center justify-center rounded-full bg-[var(--ink)] text-caption font-semibold text-[var(--canvas)]">
                {user.name?.charAt(0)?.toUpperCase() ?? "?"}
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 p-6">
          {networkError && (
            <div className="mb-4 rounded-md border border-[var(--warning)]/20 bg-[var(--warning-soft)] px-4 py-3 text-sm text-[var(--warning-deep)]">
              Connection lost. Some data may be unavailable.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
