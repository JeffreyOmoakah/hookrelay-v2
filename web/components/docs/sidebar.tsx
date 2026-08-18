"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Rocket,
  Lightbulb,
  Compass,
  Code2,
  CreditCard,
  ChevronRight,
  Network,
} from "lucide-react"

interface DocsSidebarProps {
  className?: string
}

const SECTIONS = [
  {
    title: "Getting Started",
    icon: Rocket,
    items: [
      { title: "Quick Start", href: "/docs/getting-started" },
      { title: "Create an Endpoint", href: "/docs/getting-started/create-endpoint" },
      { title: "Capture a Webhook", href: "/docs/getting-started/capture-webhook" },
      { title: "Replay a Webhook", href: "/docs/getting-started/replay-webhook" },
    ],
  },
  {
    title: "Core Concepts",
    icon: Lightbulb,
    items: [
      { title: "Overview", href: "/docs/core-concepts" },
      { title: "Endpoints", href: "/docs/core-concepts/endpoints" },
      { title: "Events", href: "/docs/core-concepts/events" },
      { title: "Replays", href: "/docs/core-concepts/replays" },
      { title: "Scenarios", href: "/docs/core-concepts/scenarios" },
    ],
  },
  {
    title: "Tunnels",
    icon: Network,
    items: [
      { title: "Overview", href: "/docs/tunnels" },
      { title: "Quick Start", href: "/docs/tunnels/quickstart" },
      { title: "API Reference", href: "/docs/tunnels/api" },
    ],
  },
  {
    title: "Guides",
    icon: Compass,
    items: [
      { title: "Overview", href: "/docs/guides" },
      { title: "Stripe Integration", href: "/docs/guides/stripe-integration" },
      { title: "GitHub Integration", href: "/docs/guides/github-integration" },
      { title: "Mutating Payloads", href: "/docs/guides/mutate-payload" },
      { title: "CI Integration", href: "/docs/guides/ci-integration" },
      { title: "GitHub Actions", href: "/docs/guides/ci-integration/github-actions" },
    ],
  },
  {
    title: "API Reference",
    icon: Code2,
    items: [
      { title: "Overview", href: "/docs/api-reference" },
      { title: "Authentication", href: "/docs/api-reference/authentication" },
      { title: "Endpoints API", href: "/docs/api-reference/endpoints-api" },
      { title: "Events API", href: "/docs/api-reference/events-api" },
      { title: "Replays API", href: "/docs/api-reference/replays-api" },
      { title: "Scenarios API", href: "/docs/api-reference/scenarios-api" },
      { title: "API Keys API", href: "/docs/api-reference/api-keys-api" },
    ],
  },
  {
    title: "Billing",
    icon: CreditCard,
    items: [
      { title: "Plans & Pricing", href: "/docs/billing" },
      { title: "Limits & Retention", href: "/docs/billing/limits" },
    ],
  },
]

export function DocsSidebar({ className }: DocsSidebarProps) {
  const pathname = usePathname()

  return (
    <nav className={cn("space-y-6", className)}>
      {SECTIONS.map((section) => {
        const SectionIcon = section.icon
        const isActiveSection = section.items.some(
          (item) => pathname === item.href || pathname.startsWith(item.href + "/")
        )

        return (
          <div key={section.title}>
            <div className="mb-2 flex items-center gap-2 px-3">
              <SectionIcon
                className={cn(
                  "h-3.5 w-3.5",
                  isActiveSection ? "text-[var(--ink)]" : "text-[var(--mute)]"
                )}
              />
              <h3 className="caption-mono uppercase text-[var(--mute)]">
                {section.title}
              </h3>
            </div>

            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-2 rounded-md px-3 py-1.5 text-body-sm transition-all duration-150",
                      isActive
                        ? "bg-[var(--canvas-soft)] text-[var(--ink)] font-medium"
                        : "text-[var(--body)] hover:bg-[var(--canvas-soft)] hover:text-[var(--ink)]"
                    )}
                  >
                    {isActive && (
                      <div className="h-1.5 w-1.5 rounded-full bg-[var(--ink)] shrink-0" />
                    )}
                    {!isActive && (
                      <ChevronRight className="h-3 w-3 text-[var(--hairline)] group-hover:text-[var(--mute)] shrink-0" />
                    )}
                    <span>{item.title}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )
      })}
    </nav>
  )
}
