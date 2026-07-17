import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function EventsPage() {
  return (
    <div>
      <PageHeader
        title="Events"
        description="Events are captured webhooks. Every HTTP request to your endpoint URL is stored as an event and streamed live to your dashboard."
        badge="Core Concepts"
      />

      <div className="mt-6">
        <h2 className="text-lg font-semibold">What is an event?</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          An event is a single captured webhook. When an HTTP request hits your endpoint URL,
          HookRelay stores the complete request as an event in PostgreSQL. This includes:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            HTTP method (POST, GET, PUT, DELETE, PATCH)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            All HTTP headers (stored as JSONB)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Parsed JSON body (if Content-Type is application/json)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Raw body (always stored verbatim, regardless of content type)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Source IP address
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Timestamp when received
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Data model</h2>
        <CodeBlock
          code={`CREATE TABLE events (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID NOT NULL REFERENCES endpoints(id) ON DELETE CASCADE,
    method      TEXT NOT NULL,
    headers     JSONB NOT NULL,
    body        JSONB,
    raw_body    TEXT,
    source_ip   TEXT,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`}
          language="sql"
        />
        <div className="mt-4 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Field</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">id</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">UUID</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Unique identifier</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">endpoint_id</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">UUID</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Which endpoint received this event</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">method</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">TEXT</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">HTTP method</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">headers</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">JSONB</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">All HTTP headers as JSON object</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">body</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">JSONB</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Parsed JSON body (null if not valid JSON)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">raw_body</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">TEXT</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Raw body string, always stored verbatim</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">source_ip</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">TEXT</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">IP address of the sender</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">received_at</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">TIMESTAMPTZ</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">When the webhook was received</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Live streaming</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Events are streamed to your dashboard in real-time via Server-Sent Events (SSE).
          When you have the endpoint view open, new events appear at the top of the list
          with a subtle slide-in animation.
        </p>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          The SSE connection sends two types of events:
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Event</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">webhook.captured</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">A new webhook was captured</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">replay.completed</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">A replay finished (with status code and duration)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Retention</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Events are retained based on your plan. After the retention period, events are automatically deleted:
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Plan</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2 text-xs text-foreground">Free</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">7 days</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-foreground">Builder</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">30 days</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-foreground">Team</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">90 days</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout type="info" title="Body size limit">
          HookRelay accepts request bodies up to 1MB. Larger payloads will be rejected with a 413 error.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Capture a Webhook",
            href: "/docs/getting-started/capture-webhook",
            description: "How to send webhooks to your endpoint.",
          },
          {
            title: "Events API",
            href: "/docs/api-reference/events-api",
            description: "Complete API reference for events.",
          },
        ]}
      />
    </div>
  )
}
