import { PageHeader, APIEndpoint, RelatedLinks } from "@/components/docs"

export default function EventsAPIPage() {
  return (
    <div>
      <PageHeader
        title="Events API"
        description="List and retrieve captured webhook events."
        badge="API Reference"
      />

      <APIEndpoint
        method="GET"
        path="/api/v1/endpoints/{id}/events"
        description="List events for an endpoint. Events are filtered by your plan's retention period and ordered by received_at DESC."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Endpoint ID",
          },
          {
            name: "limit",
            type: "integer",
            required: false,
            description: "Maximum number of events to return (default: 50)",
          },
          {
            name: "offset",
            type: "integer",
            required: false,
            description: "Number of events to skip (default: 0)",
          },
        ]}
        responseBody={{
          code: `[
  {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "endpoint_id": "550e8400-e29b-41d4-a716-446655440000",
    "method": "POST",
    "headers": {
      "Content-Type": ["application/json"],
      "User-Agent": ["Stripe/1.0"]
    },
    "body": {
      "type": "payment.succeeded",
      "amount": 2500
    },
    "raw_body": "{\\"type\\":\\"payment.succeeded\\",\\"amount\\":2500}",
    "source_ip": "54.187.205.237",
    "received_at": "2025-01-15T10:30:00Z"
  }
]`,
        }}
      />

      <APIEndpoint
        method="GET"
        path="/api/v1/events/{id}"
        description="Get a single event by ID."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Event ID",
          },
        ]}
        responseBody={{
          code: `{
  "id": "660e8400-e29b-41d4-a716-446655440000",
  "endpoint_id": "550e8400-e29b-41d4-a716-446655440000",
  "method": "POST",
  "headers": {
    "Content-Type": ["application/json"],
    "User-Agent": ["Stripe/1.0"]
  },
  "body": {
    "type": "payment.succeeded",
    "amount": 2500
  },
  "raw_body": "{\\"type\\":\\"payment.succeeded\\",\\"amount\\":2500}",
  "source_ip": "54.187.205.237",
  "received_at": "2025-01-15T10:30:00Z"
}`,
        }}
      />

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Pagination</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Use <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">limit</code> and{" "}
          <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">offset</code> to paginate through events:
        </p>
        <div className="mt-3 space-y-2">
          <p className="text-sm text-[var(--body)]">First page:</p>
          <code className="block rounded-lg border border-[var(--hairline)] bg-[var(--ink)] px-4 py-2 font-mono text-xs text-[var(--body)]">
            GET /api/v1/endpoints/{`{id}`}/events?limit=50&offset=0
          </code>
          <p className="text-sm text-[var(--body)]">Second page:</p>
          <code className="block rounded-lg border border-[var(--hairline)] bg-[var(--ink)] px-4 py-2 font-mono text-xs text-[var(--body)]">
            GET /api/v1/endpoints/{`{id}`}/events?limit=50&offset=50
          </code>
        </div>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Events (Core Concept)",
            href: "/docs/core-concepts/events",
            description: "Understand how events work.",
          },
          {
            title: "Capture a Webhook",
            href: "/docs/getting-started/capture-webhook",
            description: "How to send webhooks to your endpoint.",
          },
        ]}
      />
    </div>
  )
}
