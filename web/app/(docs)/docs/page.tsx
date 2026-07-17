import Link from "next/link"
import { PageHeader } from "@/components/docs/page-header"
import {
  Rocket,
  Lightbulb,
  Compass,
  Code2,
  ArrowRight,
  Webhook,
  RefreshCw,
  FlaskConical,
} from "lucide-react"

const QUICK_LINKS = [
  {
    title: "Quick Start",
    description: "Get up and running in 5 minutes. Create your first endpoint and capture a webhook.",
    href: "/docs/getting-started",
    icon: Rocket,
    color: "text-green-400 bg-green-500/10",
  },
  {
    title: "Core Concepts",
    description: "Understand endpoints, events, replays, and scenarios.",
    href: "/docs/core-concepts",
    icon: Lightbulb,
    color: "text-cyan-400 bg-cyan-500/10",
  },
  {
    title: "Integration Guides",
    description: "Step-by-step guides for Stripe, GitHub, and CI/CD integration.",
    href: "/docs/guides",
    icon: Compass,
    color: "text-violet-400 bg-violet-500/10",
  },
  {
    title: "API Reference",
    description: "Complete API documentation with examples for every endpoint.",
    href: "/docs/api-reference",
    icon: Code2,
    color: "text-orange-400 bg-orange-500/10",
  },
]

const CORE_FEATURES = [
  {
    icon: Webhook,
    title: "Capture",
    description: "Point any third-party service at a HookRelay URL. Every webhook is stored and streamed live to your dashboard.",
  },
  {
    icon: RefreshCw,
    title: "Replay",
    description: "Replay captured webhooks to any target URL. Mutate payloads before replaying to test edge cases.",
  },
  {
    icon: FlaskConical,
    title: "Test Scenarios",
    description: "Save edge cases as named scenarios. Run entire test suites from CI with a single API call.",
  },
]

export default function DocsIndexPage() {
  return (
    <div>
      <PageHeader
        title="HookRelay Documentation"
        description="Everything you need to capture, replay, and test webhooks. From quick start guides to complete API reference."
        badge="Documentation"
      />

      {/* Quick links grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {QUICK_LINKS.map((link) => {
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group relative overflow-hidden rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/20 hover:-translate-y-0.5"
            >
              <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />
              <div className="relative flex items-start gap-4">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${link.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {link.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {link.description}
                  </p>
                </div>
                <ArrowRight className="absolute right-4 top-5 h-4 w-4 text-muted-foreground/30 transition-all group-hover:text-primary group-hover:translate-x-0.5" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* How it works */}
      <div className="mt-16">
        <h2 className="text-xl font-bold tracking-tight">How HookRelay Works</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Three core primitives power everything in HookRelay.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {CORE_FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="rounded-lg border border-border/50 bg-card/50 p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                  <Icon className="h-4.5 w-4.5 text-primary" />
                </div>
                <h3 className="mt-4 font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Quick example */}
      <div className="mt-16">
        <h2 className="text-xl font-bold tracking-tight">Try It Now</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Here&apos;s how simple it is to capture a webhook:
        </p>

        <div className="mt-6 rounded-lg border border-border bg-[#0a0a0a] overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border/50 bg-[#0c0c0c] px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span className="ml-2 text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
              Terminal
            </span>
          </div>
          <div className="p-5 font-mono text-sm leading-relaxed">
            <div className="text-muted-foreground">
              <span className="text-primary">$</span>{" "}
              <span>curl -X POST https://hookrelay.dev/hooks/abc123xyz \</span>
            </div>
            <div className="text-muted-foreground">
              {"  "}-d &apos;{`{"type":"payment.failed","amount":5000}`}&apos;
            </div>
            <div className="mt-3 text-primary">
              <span className="font-bold">✓</span> Captured{" "}
              <span className="text-foreground">payment.failed</span>{" "}
              <span className="text-muted-foreground">[142ms]</span>{" "}
              <span className="text-muted-foreground">POST /hooks/abc123xyz</span>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-16 rounded-lg border border-primary/20 bg-primary/5 p-8 text-center">
        <h2 className="text-xl font-bold tracking-tight">Ready to get started?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Create your first endpoint and start capturing webhooks in under a minute.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/docs/getting-started"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Start the Quick Start
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
