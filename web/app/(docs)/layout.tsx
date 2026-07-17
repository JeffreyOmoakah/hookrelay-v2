import Link from "next/link"
import { Radio, BookOpen, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DocsSidebar } from "@/components/docs/sidebar"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      {/* Top navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-6">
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
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to app
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <div className="mx-auto max-w-[1400px] lg:px-6">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[240px] shrink-0 overflow-y-auto border-r border-border/30 py-8 lg:block">
            <DocsSidebar />
          </aside>

          {/* Content */}
          <main className="min-w-0 flex-1 py-8 lg:py-12">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
