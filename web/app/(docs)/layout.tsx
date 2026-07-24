"use client"

import Link from "next/link"
import { useState } from "react"
import { Radio, BookOpen, ArrowLeft, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DocsSidebar } from "@/components/docs/sidebar"
import { cn } from "@/lib/utils"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Top navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <Radio className="h-5 w-5 text-primary transition-colors group-hover:text-primary/80" />
                <div className="absolute inset-0 -z-10 rounded-full bg-primary/20 blur-md opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <span className="font-semibold tracking-tight">HookRelay</span>
            </Link>
            <div className="hidden items-center gap-1 sm:flex">
              <span className="text-muted-foreground/40">/</span>
              <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                Documentation
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Back to app</span>
                <span className="sm:hidden">App</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <div className="mx-auto max-w-[1400px] lg:px-6">
        <div className="flex gap-8">
          {/* Mobile sidebar */}
          <aside
            className={cn(
              "fixed inset-y-0 left-0 z-50 w-[280px] shrink-0 overflow-y-auto border-r border-border/30 bg-background py-8 px-4 transition-transform lg:hidden",
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}
            style={{ top: "3.5rem", height: "calc(100vh - 3.5rem)" }}
          >
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <span className="text-sm font-medium text-muted-foreground">Navigation</span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <DocsSidebar />
          </aside>

          {/* Desktop sidebar */}
          <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[240px] shrink-0 overflow-y-auto border-r border-border/30 py-8 lg:block">
            <DocsSidebar />
          </aside>

          {/* Content */}
          <main className="min-w-0 flex-1 py-8 lg:py-12 px-4 sm:px-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
