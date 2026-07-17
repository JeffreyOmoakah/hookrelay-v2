import { PageHeader, APIEndpoint, RelatedLinks } from "@/components/docs"

export default function ReplaysAPIPage() {
  return (
    <div>
      <PageHeader
        title="Replays API"
        description="Replay captured webhooks to any target URL."
        badge="API Reference"
      />

      <APIEndpoint
        method="POST"
        path="/api/v1/events/{id}/replay"
        description="Enqueue a replay job. The replay is processed asynchronously. Use the SSE stream to receive the result in real-time."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Event ID to replay",
          },
        ]}
        requestBody={{
          code: `{
  "target_url": "http://localhost:3000/webhooks",
  "modified_body": {
    "type": "payment.failed",
    "amount": 2500,
    "error": {"code": "insufficient_funds"}
  }
}`,
        }}
        responseBody={{
          code: `{
  "id": "770e8400-e29b-41d4-a716-446655440000",
  "event_id": "660e8400-e29b-41d4-a716-446655440000",
  "target_url": "http://localhost:3000/webhooks",
  "status": "pending",
  "created_at": "2025-01-15T10:30:00Z"
}`,
        }}
      />

      <APIEndpoint
        method="GET"
        path="/api/v1/events/{id}/replays"
        description="List all replays for an event, ordered by created_at DESC."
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
          code: `[
  {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "event_id": "660e8400-e29b-41d4-a716-446655440000",
    "target_url": "http://localhost:3000/webhooks",
    "modified_body": null,
    "status_code": 200,
    "response_body": "{\\"status\\":\\"ok\\"}",
    "duration_ms": 142,
    "error": null,
    "created_at": "2025-01-15T10:30:00Z"
  }
]`,
        }}
      />

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Request body fields</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Field</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Required</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">target_url</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">string</td>
                <td className="px-4 py-2 text-xs text-red-400">Required</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Where to send the replay</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">modified_body</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">object</td>
                <td className="px-4 py-2 text-xs text-muted-foreground/60">Optional</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Mutated payload (null = use original)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Replay status</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Replays start with status <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">pending</code> and update
          to <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">success</code>,{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">failed</code>, or{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">timeout</code> when complete.
        </p>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Replays (Core Concept)",
            href: "/docs/core-concepts/replays",
            description: "Understand how replays work.",
          },
          {
            title: "Replay a Webhook",
            href: "/docs/getting-started/replay-webhook",
            description: "Step-by-step guide.",
          },
        ]}
      />
    </div>
  )
}
