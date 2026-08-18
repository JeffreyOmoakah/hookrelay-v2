import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function ScenariosPage() {
  return (
    <div>
      <PageHeader
        title="Scenarios"
        description="Scenarios are saved test cases. Save mutated payloads as named scenarios, then run them individually or in bulk from CI."
        badge="Core Concepts"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">What is a scenario?</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          A scenario is a named test case that bundles:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            A name and optional description
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            A JSON payload
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Optional custom headers
          </li>
        </ul>
        <p className="mt-3 text-sm text-[var(--body)] leading-relaxed">
          Scenarios are tied to a specific endpoint. You can run them individually against any target URL,
          or run all scenarios for an endpoint in bulk from CI.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Creating scenarios</h2>
        <h3 className="mt-4 text-sm font-semibold">From the dashboard</h3>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          After mutating a payload in the event detail view, click &quot;Save as scenario&quot;.
          Give it a name and description, and it&apos;s saved to the endpoint&apos;s scenario list.
        </p>

        <h3 className="mt-4 text-sm font-semibold">Via the API</h3>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/scenarios \\
  -H "Cookie: session_token=YOUR_SESSION" \\
  -H "Content-Type: application/json" \\
  -d '{
    "endpoint_id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Payment failed - insufficient funds",
    "description": "Test insufficient funds error handling",
    "payload": {
      "type": "payment.failed",
      "amount": 2500,
      "error": {"code": "insufficient_funds"}
    }
  }'`}
          language="bash"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Running scenarios</h2>
        <h3 className="mt-4 text-sm font-semibold">Run a single scenario</h3>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/scenarios/{id}/run \\
  -H "Cookie: session_token=YOUR_SESSION" \\
  -H "Content-Type: application/json" \\
  -d '{"target_url": "http://localhost:3000/webhooks"}'`}
          language="bash"
        />

        <h3 className="mt-4 text-sm font-semibold">Run all scenarios (bulk)</h3>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          This is the primary CI integration point. It runs all scenarios for an endpoint
          and returns structured results:
        </p>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/endpoints/{id}/run-all \\
  -H "Authorization: Bearer hr_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"target_url": "https://staging.myapp.com/webhooks"}'`}
          language="bash"
        />

        <div className="mt-4">
          <p className="text-sm text-[var(--body)]">Response:</p>
          <CodeBlock
            code={`{
  "run_id": "550e8400-e29b-41d4-a716-446655440000",
  "endpoint_id": "660e8400-e29b-41d4-a716-446655440000",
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
      "scenario_id": "...",
      "name": "Payment succeeded",
      "status_code": 200,
      "duration_ms": 142,
      "passed": true
    },
    {
      "scenario_id": "...",
      "name": "Payment failed - insufficient funds",
      "status_code": 402,
      "duration_ms": 89,
      "passed": false
    }
  ]
}`}
            language="json"
          />
        </div>
        <Callout type="tip" title="CI integration">
          Use the bulk run API in your CI pipeline to regression test your webhook handlers.
          A scenario passes if the target returns a 2xx status code.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Data model</h2>
        <CodeBlock
          code={`CREATE TABLE scenarios (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID NOT NULL REFERENCES endpoints(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    description TEXT,
    payload     JSONB NOT NULL,
    headers     JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);`}
          language="sql"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Pass/fail criteria</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          A scenario passes if the target URL returns a <strong className="text-[var(--ink)]">2xx status code</strong> (200-299).
          Any other status code, network error, or timeout counts as a failure.
        </p>
        <Callout type="info" title="Synchronous bulk run">
          The bulk run API is synchronous — it waits for all scenarios to complete before returning.
          This is intentional for CI use, where you need the results immediately.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "CI Integration Guide",
            href: "/docs/guides/ci-integration",
            description: "Complete guide to running scenarios from CI.",
          },
          {
            title: "Scenarios API",
            href: "/docs/api-reference/scenarios-api",
            description: "Complete API reference.",
          },
        ]}
      />
    </div>
  )
}
