import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function CIIntegrationPage() {
  return (
    <div>
      <PageHeader
        title="CI Integration"
        description="Run webhook test suites from your CI pipeline using API keys and the bulk run endpoint."
        badge="Guide"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">Overview</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          HookRelay provides a bulk run API that lets you run all scenarios for an endpoint from CI.
          This is perfect for regression testing your webhook handlers — every time you deploy,
          you can verify that your application correctly handles all known webhook scenarios.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">How it works</h2>
        <ol className="mt-3 space-y-3 text-sm text-[var(--body)]">
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">1</span>
            <div>
              <strong className="text-[var(--ink)]">Create scenarios</strong> — save mutated payloads as named test cases
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">2</span>
            <div>
              <strong className="text-[var(--ink)]">Create an API key</strong> — generate a key in your HookRelay settings
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">3</span>
            <div>
              <strong className="text-[var(--ink)]">Call the bulk run API</strong> — from your CI pipeline, POST to the run-all endpoint
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">4</span>
            <div>
              <strong className="text-[var(--ink)]">Check results</strong> — the API returns structured pass/fail results for each scenario
            </div>
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">The bulk run API</h2>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/endpoints/{endpoint_id}/run-all \\
  -H "Authorization: Bearer hr_live_YOUR_API_KEY" \\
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
      "scenario_id": "770e8400-e29b-41d4-a716-446655440000",
      "name": "Payment succeeded",
      "status_code": 200,
      "duration_ms": 142,
      "passed": true
    },
    {
      "scenario_id": "880e8400-e29b-41d4-a716-446655440000",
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
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Pass/fail criteria</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          A scenario passes if the target URL returns a <strong className="text-[var(--ink)]">2xx status code</strong> (200-299).
          Any other status code, network error, or timeout counts as a failure.
        </p>
        <Callout type="info" title="Synchronous API">
          The bulk run API is synchronous — it waits for all scenarios to complete before returning.
          This is intentional for CI use, where you need the results immediately to determine pass/fail.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Using in CI</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Here&apos;s how to use the bulk run API in your CI pipeline. The key is to check the{" "}
          <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">summary.failed</code> field
          and exit with a non-zero code if any scenarios failed.
        </p>

        <div className="mt-4">
          <Link
            href="/docs/guides/ci-integration/github-actions"
            className="group flex items-center justify-between rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-4 transition-all hover:border-[var(--link)]/20"
          >
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--link)] transition-colors">
                GitHub Actions Guide →
              </h3>
              <p className="mt-1 text-xs text-[var(--body)]">
                Complete example for GitHub Actions workflows
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--body)]/40 group-hover:text-[var(--link)] transition-colors" />
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">API key authentication</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          The bulk run API uses API key authentication (not session cookies). Create an API key in your
          HookRelay settings and pass it in the <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">Authorization</code> header.
        </p>
        <CodeBlock
          code={`Authorization: Bearer hr_live_YOUR_API_KEY`}
          language="bash"
        />
        <Callout type="warning" title="Keep API keys secret">
          Never commit API keys to your repository. Use CI environment variables or secrets management.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "GitHub Actions",
            href: "/docs/guides/ci-integration/github-actions",
            description: "Complete GitHub Actions example.",
          },
          {
            title: "API Keys API",
            href: "/docs/api-reference/api-keys-api",
            description: "Create and manage API keys.",
          },
          {
            title: "Scenarios API",
            href: "/docs/api-reference/scenarios-api",
            description: "Complete scenarios API reference.",
          },
        ]}
      />
    </div>
  )
}
