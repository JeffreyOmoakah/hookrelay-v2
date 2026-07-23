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
import { useState } from "react"

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Endpoints", href: "/dashboard", icon: Radio },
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
      <AppShell>{children}</AppShell>
    </AuthProvider>
  )
}

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, loading, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col border-r border-border/50 bg-[#0a0a0a] transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Background effects */}
        <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-primary/[0.02] to-transparent pointer-events-none" />

        {/* Logo */}
        <div className="relative flex h-16 items-center px-5 border-b border-border/30">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 group"
          >
            <div className="relative">
              <div className="absolute inset-0 -z-10 rounded-lg bg-primary/20 blur-xl opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 ring-1 ring-primary/20 transition-all group-hover:ring-primary/40">
                <Radio className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div>
              <span className="font-bold tracking-tight text-foreground">
                HookRelay
              </span>
              <p className="text-[10px] text-muted-foreground/60 font-medium">
                Webhook QA
              </p>
            </div>
          </Link>
          <button
            className="ml-auto lg:hidden text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Workspace */}
        {user && (
          <div className="relative px-4 py-4">
            <div className="relative overflow-hidden rounded-xl border border-border/40 bg-gradient-to-br from-[#111111] to-[#0c0c0c] p-4">
              <div className="absolute top-0 right-0 h-20 w-20 -translate-y-10 translate-x-10 rounded-full bg-gradient-to-br from-primary/10 to-transparent blur-2xl" />

              <div className="relative">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground/70 truncate max-w-[140px]">
                      {user.email}
                    </p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 ring-1 ring-primary/20">
                    <span className="text-xs font-bold text-primary">
                      {user.name?.charAt(0)?.toUpperCase() ?? "?"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <Shield className="h-3 w-3 text-primary" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                      {user.plan}
                    </span>
                  </div>
                  <div className="h-1 w-1 rounded-full bg-border" />
                  <span className="text-[10px] text-muted-foreground/60">
                    {user.plan === "free" ? "7d" : user.plan === "builder" ? "30d" : "90d"} retention
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="relative flex-1 px-3">
          <div className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                    active
                      ? "bg-gradient-to-r from-primary/10 to-primary/5 text-foreground"
                      : "text-muted-foreground hover:bg-[#1a1a1a] hover:text-foreground"
                  )}
                >
                  {active && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-0.5 rounded-full bg-gradient-to-b from-primary to-primary/50" />
                  )}
                  <item.icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>

          {/* Separator with gradient */}
          <div className="my-4 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />

          {/* Settings section */}
          <div className="mb-2 px-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40">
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
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                    active
                      ? "bg-gradient-to-r from-primary/10 to-primary/5 text-foreground"
                      : "text-muted-foreground hover:bg-[#1a1a1a] hover:text-foreground"
                  )}
                >
                  {active && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-0.5 rounded-full bg-gradient-to-b from-primary to-primary/50" />
                  )}
                  <item.icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Bottom - Sign out */}
        <div className="relative border-t border-border/30 p-4">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

          <Button
            variant="ghost"
            size="sm"
            className="relative w-full justify-start gap-2 text-muted-foreground hover:text-foreground hover:bg-[#1a1a1a]"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm">Sign out</span>
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-14 items-center border-b border-border px-4 lg:px-6 bg-[#0a0a0a]">
          <button
            className="mr-4 lg:hidden text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                {user.name}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 ring-1 ring-primary/20">
                <span className="text-xs font-bold text-primary">
                  {user.name?.charAt(0)?.toUpperCase() ?? "?"}
                </span>
              </div>
            </div>
          )}
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
