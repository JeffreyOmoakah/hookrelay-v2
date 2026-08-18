import { PageHeader, APIEndpoint, CodeBlock, RelatedLinks } from "@/components/docs"

export default function EndpointsAPIPage() {
  return (
    <div>
      <PageHeader
        title="Endpoints API"
        description="Create, list, and delete webhook capture endpoints."
        badge="API Reference"
      />

      <APIEndpoint
        method="GET"
        path="/api/v1/endpoints"
        description="List all endpoints for the authenticated user."
        auth="session"
        responseBody={{
          code: `[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "slug": "abc123xyz",
    "name": "Stripe Production",
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-15T10:30:00Z"
  }
]`,
        }}
      />

      <APIEndpoint
        method="POST"
        path="/api/v1/endpoints"
        description="Create a new endpoint. Returns the created endpoint with a generated slug."
        auth="session"
        requestBody={{
          code: `{
  "name": "Stripe Production"
}`,
        }}
        responseBody={{
          code: `{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slug": "abc123xyz",
  "name": "Stripe Production",
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z"
}`,
        }}
      />

      <APIEndpoint
        method="DELETE"
        path="/api/v1/endpoints/{id}"
        description="Delete an endpoint and all associated events, replays, and scenarios. This cannot be undone."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Endpoint ID",
          },
        ]}
      />

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Example: Create and use an endpoint</h2>
        <CodeBlock
          code={`# Create endpoint
curl -X POST https://hookrelay.dev/api/v1/endpoints \\
  -H "Cookie: session_token=YOUR_SESSION" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Stripe Production"}'

# Response includes slug
# "slug": "abc123xyz"

# Your capture URL is:
# https://hookrelay.dev/hooks/abc123xyz

# Send a webhook to it
curl -X POST https://hookrelay.dev/hooks/abc123xyz \\
  -H "Content-Type: application/json" \\
  -d '{"type":"payment.succeeded","amount":2500}'

# List endpoints
curl https://hookrelay.dev/api/v1/endpoints \\
  -H "Cookie: session_token=YOUR_SESSION"`}
          language="bash"
        />
      </div>

      <RelatedLinks
        links={[
          {
            title: "Endpoints (Core Concept)",
            href: "/docs/core-concepts/endpoints",
            description: "Understand how endpoints work.",
          },
          {
            title: "Create an Endpoint",
            href: "/docs/getting-started/create-endpoint",
            description: "Step-by-step guide.",
          },
        ]}
      />
    </div>
  )
}
