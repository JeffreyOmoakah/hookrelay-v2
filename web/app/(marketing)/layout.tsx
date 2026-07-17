import Link from "next/link"
import { Radio } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <Radio className="h-5 w-5 text-primary transition-colors group-hover:text-primary/80" />
              <div className="absolute inset-0 -z-10 rounded-full bg-primary/20 blur-md opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <span className="font-semibold tracking-tight">HookRelay</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link href="/docs" className="hidden sm:block">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
              >
                Docs
              </Button>
            </Link>
            <Link href="/pricing" className="hidden sm:block">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
              >
                Pricing
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
              >
                Sign in
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {children}
    </div>
  )
}
