import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function CreateEndpointPage() {
  return (
    <div>
      <PageHeader
        title="Create an Endpoint"
        description="Endpoints are the foundation of HookRelay. Each endpoint gives you a unique URL to capture incoming webhooks."
        badge="Getting Started"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">What is an endpoint?</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          An endpoint is a named webhook capture URL. When you create an endpoint, HookRelay generates
          a unique URL like <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">hookrelay.dev/hooks/abc123xyz</code>.
          Any HTTP request sent to that URL is captured and stored.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Creating an endpoint</h2>

        <h3 className="mt-4 text-sm font-semibold">Via the Dashboard</h3>
        <ol className="mt-2 space-y-2 text-sm text-[var(--body)]">
          <li>1. Go to your <a href="/dashboard" className="text-[var(--link)] hover:underline">Dashboard</a></li>
          <li>2. Click the <strong className="text-[var(--ink)]">&quot;New Endpoint&quot;</strong> button</li>
          <li>3. Enter a descriptive name (e.g., &quot;Stripe Production&quot; or &quot;GitHub Staging&quot;)</li>
          <li>4. Click <strong className="text-[var(--ink)]">&quot;Create&quot;</strong></li>
        </ol>

        <h3 className="mt-6 text-sm font-semibold">Via the API</h3>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/endpoints \\
  -H "Cookie: session_token=YOUR_SESSION" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Stripe Production"}'`}
          language="bash"
        />

        <div className="mt-4">
          <p className="text-sm text-[var(--body)]">Response:</p>
          <CodeBlock
            code={`{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slug": "abc123xyz",
  "name": "Stripe Production",
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z"
}`}
            language="json"
          />
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Understanding the response</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Field</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">id</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Unique identifier for the endpoint</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">slug</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Random 12-char token used in the capture URL</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">name</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Your human-readable name for the endpoint</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">created_at</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">When the endpoint was created</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Your capture URL</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Once created, your endpoint has a permanent capture URL:
        </p>
        <CodeBlock
          code="https://hookrelay.dev/hooks/{slug}"
          language="bash"
        />
        <p className="mt-3 text-sm text-[var(--body)] leading-relaxed">
          Point any third-party service (Stripe, GitHub, Shopify, etc.) at this URL.
          Every incoming request will be captured and appear in your dashboard in real-time.
        </p>
        <Callout type="tip" title="Use descriptive names">
          Name your endpoints after the service and environment they&apos;re used for.
          Examples: &quot;Stripe Production&quot;, &quot;GitHub Staging&quot;, &quot;Shopify Dev&quot;.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Plan limits</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Each plan has a limit on the number of endpoints you can create:
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Plan</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Endpoints</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Free</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">1</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">$0</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Builder</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">5</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">$19/mo</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Team</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Unlimited</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">$79/mo</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Deleting an endpoint</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          You can delete an endpoint from the dashboard (three-dot menu → Delete) or via the API:
        </p>
        <CodeBlock
          code={`curl -X DELETE https://hookrelay.dev/api/v1/endpoints/{id} \\
  -H "Cookie: session_token=YOUR_SESSION"`}
          language="bash"
        />
        <Callout type="warning" title="This is permanent">
          Deleting an endpoint also deletes all captured events, replays, and scenarios
          associated with it. This cannot be undone.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Capture a Webhook",
            href: "/docs/getting-started/capture-webhook",
            description: "Learn how to point services at your capture URL.",
          },
          {
            title: "Endpoints (Core Concept)",
            href: "/docs/core-concepts/endpoints",
            description: "Deep dive into how endpoints work.",
          },
          {
            title: "Endpoints API",
            href: "/docs/api-reference/endpoints-api",
            description: "Complete API reference for endpoint operations.",
          },
        ]}
      />
    </div>
  )
}
