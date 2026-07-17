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
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth, AuthProvider } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useState } from "react"

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Endpoints", href: "/dashboard", icon: Radio },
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
          "fixed inset-y-0 left-0 z-50 flex w-[220px] flex-col border-r border-border bg-[#0c0c0c] transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Noise overlay */}
        <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />

        {/* Logo */}
        <div className="relative flex h-14 items-center px-4 border-b border-border/50">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="relative">
              <Radio className="h-5 w-5 text-primary transition-colors group-hover:text-primary/80" />
              <div className="absolute inset-0 -z-10 rounded-full bg-primary/20 blur-md opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <span className="font-semibold tracking-tight">HookRelay</span>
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
          <div className="relative px-3 py-3">
            <div className="rounded-md border border-border/50 bg-[#111111] px-3 py-2.5">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="text-[10px] font-medium uppercase tracking-wider text-primary/80">
                  {user.plan} plan
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="relative flex-1 space-y-0.5 px-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all duration-150",
                  active
                    ? "bg-primary/5 text-foreground shadow-[inset_2px_0_0_0_hsl(142.1_76.2%_36.3%)]"
                    : "text-muted-foreground hover:bg-[#1a1a1a] hover:text-foreground"
                )}
              >
                <item.icon className={cn("h-4 w-4", active && "text-primary")} />
                {item.label}
              </Link>
            )
          })}

          <Separator className="my-3 opacity-50" />

          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50">
            Settings
          </p>
          {SETTINGS_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all duration-150",
                  active
                    ? "bg-primary/5 text-foreground shadow-[inset_2px_0_0_0_hsl(142.1_76.2%_36.3%)]"
                    : "text-muted-foreground hover:bg-[#1a1a1a] hover:text-foreground"
                )}
              >
                <item.icon className={cn("h-4 w-4", active && "text-primary")} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="relative border-t border-border/50 p-3">
          {user && (
            <div className="space-y-2">
              <p className="truncate px-1 text-[11px] text-muted-foreground/60">
                {user.email}
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
                onClick={logout}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </div>
          )}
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
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary ring-1 ring-primary/20">
                {user.name?.charAt(0)?.toUpperCase() ?? "?"}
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
