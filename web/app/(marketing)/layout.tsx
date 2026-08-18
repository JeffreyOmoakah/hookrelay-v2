import Link from "next/link"
import { Radio } from "lucide-react"

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[var(--canvas-soft)]">
      <header className="sticky top-0 z-50 border-b border-[var(--hairline)] bg-[var(--canvas)]">
        <div className="mx-auto flex h-16 max-w-page items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Radio className="size-5 text-[var(--ink)]" />
            <span className="text-body-sm-strong tracking-tight">HookRelay</span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              href="/docs"
              className="rounded-full px-3 py-2 text-body-sm text-[var(--body)] transition-colors hover:text-[var(--ink)]"
            >
              Docs
            </Link>
            <Link
              href="/pricing"
              className="rounded-full px-3 py-2 text-body-sm text-[var(--body)] transition-colors hover:text-[var(--ink)]"
            >
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/auth/login">
              <span className="inline-flex h-7 items-center rounded-sm px-2 text-body-sm-strong text-[var(--ink)] transition-colors hover:text-[var(--body)]">
                Log In
              </span>
            </Link>
            <Link href="/auth/register">
              <span className="inline-flex h-7 items-center rounded-sm bg-[var(--ink)] px-2 text-body-sm-strong text-[var(--canvas)] transition-colors hover:bg-[var(--ink)]/90">
                Sign Up
              </span>
            </Link>
          </div>
        </div>
      </header>

      {children}
    </div>
  )
}
