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
    <div className="min-h-screen bg-[var(--canvas-soft)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <header className="sticky top-0 z-50 border-b border-[var(--hairline)] bg-[var(--canvas)]">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden text-[var(--body)] hover:text-[var(--ink)] transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-2.5 group">
              <Radio className="h-5 w-5 text-[var(--ink)] transition-colors group-hover:text-[var(--body)]" />
              <span className="text-body-sm-strong">HookRelay</span>
            </Link>
            <div className="hidden items-center gap-1 sm:flex">
              <span className="text-[var(--mute)]">/</span>
              <div className="flex items-center gap-1.5 text-body-sm text-[var(--body)]">
                <BookOpen className="h-3.5 w-3.5 text-[var(--link)]" />
                Documentation
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-1.5 text-[var(--body)]">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Back to app</span>
                <span className="sm:hidden">App</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] lg:px-6">
        <div className="flex gap-8">
          <aside
            className={cn(
              "fixed inset-y-0 left-0 z-50 w-[280px] shrink-0 overflow-y-auto border-r border-[var(--hairline)] bg-[var(--canvas)] py-8 px-4 transition-transform lg:hidden",
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}
            style={{ top: "4rem", height: "calc(100vh - 4rem)" }}
          >
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <span className="text-body-sm text-[var(--body)]">Navigation</span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-[var(--body)] hover:text-[var(--ink)] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <DocsSidebar />
          </aside>

          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[240px] shrink-0 overflow-y-auto border-r border-[var(--hairline)] bg-[var(--canvas)] py-8 lg:block">
            <DocsSidebar />
          </aside>

          <main className="min-w-0 flex-1 py-12 px-4 sm:px-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
