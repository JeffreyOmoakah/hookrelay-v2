import { PageHeader, RelatedLinks } from "@/components/docs"
import { Webhook, RefreshCw, FlaskConical, Radio } from "lucide-react"

export default function CoreConceptsPage() {
  return (
    <div>
      <PageHeader
        title="Core Concepts"
        description="Understand the fundamental building blocks of HookRelay: endpoints, events, replays, and scenarios."
        badge="Core Concepts"
      />

      <div className="mt-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          HookRelay is built around four core primitives that work together to give you
          complete control over webhook testing and development.
        </p>
      </div>

      <div className="mt-8 space-y-8">
        {/* Endpoints */}
        <div className="rounded-lg border border-border/50 bg-card/50 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-500/10">
              <Radio className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Endpoints</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                An endpoint is a named webhook capture URL. Each endpoint gets a unique URL like{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">hookrelay.dev/hooks/abc123xyz</code>.
                Point any third-party service at this URL to start capturing webhooks.
              </p>
              <a
                href="/docs/core-concepts/endpoints"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Learn more about endpoints →
              </a>
            </div>
          </div>
        </div>

        {/* Events */}
        <div className="rounded-lg border border-border/50 bg-card/50 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10">
              <Webhook className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Events</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                An event is a captured webhook. Every HTTP request to your endpoint URL is stored as an event,
                including the method, headers, body, source IP, and timestamp. Events are streamed live
                to your dashboard via Server-Sent Events.
              </p>
              <a
                href="/docs/core-concepts/events"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Learn more about events →
              </a>
            </div>
          </div>
        </div>

        {/* Replays */}
        <div className="rounded-lg border border-border/50 bg-card/50 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
              <RefreshCw className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Replays</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                A replay sends a captured event to any target URL. You can replay the original payload
                or mutate it first to test edge cases. Replays are processed asynchronously and stream
                results back to your dashboard in real-time.
              </p>
              <a
                href="/docs/core-concepts/replays"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Learn more about replays →
              </a>
            </div>
          </div>
        </div>

        {/* Scenarios */}
        <div className="rounded-lg border border-border/50 bg-card/50 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500/10">
              <FlaskConical className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Scenarios</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                A scenario is a saved test case. Save mutated payloads as named scenarios, then run
                them individually or in bulk from CI. Perfect for regression testing webhook handlers
                against known edge cases.
              </p>
              <a
                href="/docs/core-concepts/scenarios"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Learn more about scenarios →
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-semibold">How they work together</h2>
        <div className="mt-4 rounded-lg border border-border/50 bg-[#0a0a0a] p-6">
          <div className="space-y-4 text-sm text-muted-foreground">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                1
              </span>
              <div>
                <strong className="text-foreground">Third-party service</strong> sends a webhook to your endpoint URL
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                2
              </span>
              <div>
                <strong className="text-foreground">HookRelay</strong> captures the webhook and stores it as an <strong className="text-foreground">event</strong>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                3
              </span>
              <div>
                The event appears in your dashboard in real-time via SSE
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                4
              </span>
              <div>
                You inspect the event, optionally mutate the payload, and <strong className="text-foreground">replay</strong> it to your local server
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                5
              </span>
              <div>
                If the mutated payload is useful for testing, save it as a <strong className="text-foreground">scenario</strong>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                6
              </span>
              <div>
                Run all scenarios from CI to regression test your webhook handlers
              </div>
            </div>
          </div>
        </div>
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
