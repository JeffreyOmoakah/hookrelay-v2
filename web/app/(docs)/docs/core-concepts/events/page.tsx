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
        <h2 className="display-sm text-[var(--ink)]">What is an event?</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          An event is a single captured webhook. When an HTTP request hits your endpoint URL,
          HookRelay stores the complete request as an event in PostgreSQL. This includes:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            HTTP method (POST, GET, PUT, DELETE, PATCH)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            All HTTP headers (stored as JSONB)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Parsed JSON body (if Content-Type is application/json)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Raw body (always stored verbatim, regardless of content type)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Source IP address
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Timestamp when received
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Data model</h2>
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
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Field</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Type</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">id</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">UUID</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Unique identifier</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">endpoint_id</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">UUID</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Which endpoint received this event</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">method</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">TEXT</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">HTTP method</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">headers</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">JSONB</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">All HTTP headers as JSON object</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">body</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">JSONB</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Parsed JSON body (null if not valid JSON)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">raw_body</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">TEXT</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Raw body string, always stored verbatim</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">source_ip</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">TEXT</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">IP address of the sender</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">received_at</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">TIMESTAMPTZ</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">When the webhook was received</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Live streaming</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Events are streamed to your dashboard in real-time via Server-Sent Events (SSE).
          When you have the endpoint view open, new events appear at the top of the list
          with a subtle slide-in animation.
        </p>
        <p className="mt-3 text-sm text-[var(--body)] leading-relaxed">
          The SSE connection sends two types of events:
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Event</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">webhook.captured</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">A new webhook was captured</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">replay.completed</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">A replay finished (with status code and duration)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Retention</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Events are retained based on your plan. After the retention period, events are automatically deleted:
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Plan</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Free</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">7 days</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Builder</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">30 days</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Team</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">90 days</td>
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
