import { PageHeader, APIEndpoint, RelatedLinks } from "@/components/docs"

export default function ScenariosAPIPage() {
  return (
    <div>
      <PageHeader
        title="Scenarios API"
        description="Create, list, delete, and run test scenarios."
        badge="API Reference"
      />

      <APIEndpoint
        method="GET"
        path="/api/v1/endpoints/{id}/scenarios"
        description="List all scenarios for an endpoint."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Endpoint ID",
          },
        ]}
        responseBody={{
          code: `[
  {
    "id": "880e8400-e29b-41d4-a716-446655440000",
    "endpoint_id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Payment failed - insufficient funds",
    "description": "Test insufficient funds error handling",
    "payload": {
      "type": "payment.failed",
      "amount": 2500,
      "error": {"code": "insufficient_funds"}
    },
    "headers": null,
    "created_at": "2025-01-15T10:30:00Z"
  }
]`,
        }}
      />

      <APIEndpoint
        method="POST"
        path="/api/v1/scenarios"
        description="Create a new scenario."
        auth="session"
        requestBody={{
          code: `{
  "endpoint_id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Payment failed - insufficient funds",
  "description": "Test insufficient funds error handling",
  "payload": {
    "type": "payment.failed",
    "amount": 2500,
    "error": {"code": "insufficient_funds"}
  },
  "headers": {
    "X-Custom-Header": "test-value"
  }
}`,
        }}
        responseBody={{
          code: `{
  "id": "880e8400-e29b-41d4-a716-446655440000",
  "endpoint_id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Payment failed - insufficient funds",
  "description": "Test insufficient funds error handling",
  "payload": {
    "type": "payment.failed",
    "amount": 2500,
    "error": {"code": "insufficient_funds"}
  },
  "headers": {
    "X-Custom-Header": "test-value"
  },
  "created_at": "2025-01-15T10:30:00Z"
}`,
        }}
      />

      <APIEndpoint
        method="DELETE"
        path="/api/v1/scenarios/{id}"
        description="Delete a scenario."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Scenario ID",
          },
        ]}
      />

      <APIEndpoint
        method="POST"
        path="/api/v1/scenarios/{id}/run"
        description="Run a single scenario against a target URL."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Scenario ID",
          },
        ]}
        requestBody={{
          code: `{
  "target_url": "http://localhost:3000/webhooks"
}`,
        }}
        responseBody={{
          code: `{
  "scenario_id": "880e8400-e29b-41d4-a716-446655440000",
  "name": "Payment failed - insufficient funds",
  "status_code": 200,
  "duration_ms": 142,
  "passed": true
}`,
        }}
      />

      <APIEndpoint
        method="POST"
        path="/api/v1/endpoints/{id}/run-all"
        description="Run all scenarios for an endpoint. This is the primary CI integration endpoint. Returns structured results for all scenarios."
        auth="apikey"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "Endpoint ID",
          },
        ]}
        requestBody={{
          code: `{
  "target_url": "https://staging.myapp.com/webhooks"
}`,
        }}
        responseBody={{
          code: `{
  "run_id": "990e8400-e29b-41d4-a716-446655440000",
  "endpoint_id": "550e8400-e29b-41d4-a716-446655440000",
  "target_url": "https://staging.myapp.com/webhooks",
  "started_at": "2025-01-15T10:30:00Z",
  "completed_at": "2025-01-15T10:30:05Z",
  "summary": {
    "total": 8,
    "passed": 7,
    "failed": 1
  },
  "results": [
    {
      "scenario_id": "880e8400-e29b-41d4-a716-446655440000",
      "name": "Payment succeeded",
      "status_code": 200,
      "duration_ms": 142,
      "passed": true
    },
    {
      "scenario_id": "990e8400-e29b-41d4-a716-446655440000",
      "name": "Payment failed - insufficient funds",
      "status_code": 402,
      "duration_ms": 89,
      "passed": false
    }
  ]
}`,
        }}
      />

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Pass/fail criteria</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          A scenario passes if the target URL returns a <strong className="text-[var(--ink)]">2xx status code</strong> (200-299).
          Any other status code, network error, or timeout counts as a failure.
        </p>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Scenarios (Core Concept)",
            href: "/docs/core-concepts/scenarios",
            description: "Understand how scenarios work.",
          },
          {
            title: "CI Integration",
            href: "/docs/guides/ci-integration",
            description: "Guide to running scenarios from CI.",
          },
        ]}
      />
    </div>
  )
}
