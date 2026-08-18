import { PageHeader, RelatedLinks } from "@/components/docs"
import Link from "next/link"
import { CreditCard, Github, GitBranch, FlaskConical, ArrowRight } from "lucide-react"

const GUIDES = [
  {
    title: "Stripe Integration",
    description: "Set up Stripe webhook testing with HookRelay. Capture payment events, replay them, and test edge cases.",
    href: "/docs/guides/stripe-integration",
    icon: CreditCard,
    color: "text-[var(--violet)] bg-[var(--violet-soft)]",
  },
  {
    title: "GitHub Integration",
    description: "Capture GitHub webhooks for push events, PRs, and more. Test your CI/CD pipelines locally.",
    href: "/docs/guides/github-integration",
    icon: Github,
    color: "text-[var(--ink)] bg-[var(--canvas-soft-2)]",
  },
  {
    title: "Mutating Payloads",
    description: "Learn how to modify captured webhook payloads to test edge cases and error handling.",
    href: "/docs/guides/mutate-payload",
    icon: GitBranch,
    color: "text-[var(--warning-deep)] bg-[var(--warning-soft)]",
  },
  {
    title: "CI Integration",
    description: "Run webhook test suites from your CI pipeline using API keys and the bulk run endpoint.",
    href: "/docs/guides/ci-integration",
    icon: FlaskConical,
    color: "text-[var(--cyan-deep)] bg-[var(--cyan-soft)]",
  },
]

export default function GuidesPage() {
  return (
    <div>
      <PageHeader
        title="Guides"
        description="Step-by-step guides for integrating HookRelay with popular services and workflows."
        badge="Guides"
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((guide) => {
          const Icon = guide.icon
          return (
            <Link
              key={guide.href}
              href={guide.href}
              className="group relative overflow-hidden rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-5 transition-all hover:border-[var(--link)]/20 hover:-translate-y-0.5"
            >
              <div className="absolute inset-0 opacity-[0.015] pointer-events-none" />
              <div className="relative flex items-start gap-4">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${guide.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-[var(--ink)] group-hover:text-[var(--link)] transition-colors">
                    {guide.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--body)] leading-relaxed">
                    {guide.description}
                  </p>
                </div>
                <ArrowRight className="absolute right-4 top-5 h-4 w-4 text-[var(--body)]/30 transition-all group-hover:text-[var(--link)] group-hover:translate-x-0.5" />
              </div>
            </Link>
          )
        })}
      </div>

      <RelatedLinks
        links={[
          {
            title: "Quick Start",
            href: "/docs/getting-started",
            description: "Get up and running in 5 minutes.",
          },
          {
            title: "API Reference",
            href: "/docs/api-reference",
            description: "Complete API documentation.",
          },
        ]}
      />
    </div>
  )
}
