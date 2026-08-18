import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function CaptureWebhookPage() {
  return (
    <div>
      <PageHeader
        title="Capture a Webhook"
        description="Learn how to point any third-party service at your HookRelay capture URL and start receiving webhooks in real-time."
        badge="Getting Started"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">How capture works</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          When an HTTP request hits your capture URL, HookRelay:
        </p>
        <ol className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">1</span>
            Stores the full request (method, headers, body, source IP) in PostgreSQL
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">2</span>
            Streams the event live to your dashboard via Server-Sent Events
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">3</span>
            Returns a 200 OK to the sender (so they don&apos;t retry)
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Testing with curl</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          The fastest way to test your capture URL is with curl:
        </p>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/hooks/YOUR_SLUG \\
  -H "Content-Type: application/json" \\
  -d '{"event":"test","data":{"id":123}}'`}
          language="bash"
        />
        <p className="mt-3 text-sm text-[var(--body)]">
          The response will be <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">200 OK</code> with an empty body.
          This is intentional — HookRelay always returns 200 to the sender so they don&apos;t retry.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Integrating with services</h2>

        <h3 className="mt-4 text-sm font-semibold">Stripe</h3>
        <ol className="mt-2 space-y-2 text-sm text-[var(--body)]">
          <li>1. Go to <strong className="text-[var(--ink)]">Stripe Dashboard → Developers → Webhooks</strong></li>
          <li>2. Click <strong className="text-[var(--ink)]">&quot;Add endpoint&quot;</strong></li>
          <li>3. Enter your HookRelay URL: <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">https://hookrelay.dev/hooks/YOUR_SLUG</code></li>
          <li>4. Select the events you want to listen to (e.g., <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-xs font-mono">payment_intent.succeeded</code>)</li>
          <li>5. Click <strong className="text-[var(--ink)]">&quot;Add endpoint&quot;</strong></li>
        </ol>
        <Callout type="tip" title="Stripe test mode">
          Use Stripe&apos;s test mode to send test webhooks without processing real payments.
          You can also use the &quot;Send test webhook&quot; button in the Stripe dashboard.
        </Callout>

        <h3 className="mt-6 text-sm font-semibold">GitHub</h3>
        <ol className="mt-2 space-y-2 text-sm text-[var(--body)]">
          <li>1. Go to your repository <strong className="text-[var(--ink)]">Settings → Webhooks</strong></li>
          <li>2. Click <strong className="text-[var(--ink)]">&quot;Add webhook&quot;</strong></li>
          <li>3. Set <strong className="text-[var(--ink)]">Payload URL</strong> to your HookRelay URL</li>
          <li>4. Set <strong className="text-[var(--ink)]">Content type</strong> to <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-xs font-mono">application/json</code></li>
          <li>5. Choose which events to send (or select &quot;Send me everything&quot;)</li>
          <li>6. Click <strong className="text-[var(--ink)]">&quot;Add webhook&quot;</strong></li>
        </ol>

        <h3 className="mt-6 text-sm font-semibold">Shopify</h3>
        <ol className="mt-2 space-y-2 text-sm text-[var(--body)]">
          <li>1. Go to your Shopify admin <strong className="text-[var(--ink)]">Settings → Notifications → Webhooks</strong></li>
          <li>2. Click <strong className="text-[var(--ink)]">&quot;Create webhook&quot;</strong></li>
          <li>3. Choose the event (e.g., &quot;Order created&quot;)</li>
          <li>4. Set the <strong className="text-[var(--ink)]">URL</strong> to your HookRelay capture URL</li>
          <li>5. Click <strong className="text-[var(--ink)]">&quot;Create webhook&quot;</strong></li>
        </ol>

        <h3 className="mt-6 text-sm font-semibold">Any other service</h3>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          HookRelay works with any service that can send HTTP POST requests. Just set the
          webhook URL to your HookRelay capture URL. HookRelay accepts any HTTP method
          (POST, PUT, PATCH, GET, DELETE) and any content type.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">What gets stored</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Every captured webhook stores:
        </p>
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
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">method</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">HTTP method (POST, GET, PUT, etc.)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">headers</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">All HTTP headers as JSON</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">body</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Parsed JSON body (if Content-Type is application/json)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">raw_body</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Raw body string, always stored verbatim</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">source_ip</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">IP address of the sender</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">received_at</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Timestamp when the webhook was received</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout type="info" title="Body size limit">
          HookRelay accepts request bodies up to 1MB. Larger payloads will be rejected with a 413 error.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Live streaming</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Events appear in your dashboard in real-time via Server-Sent Events (SSE).
          When you have the endpoint view open, new webhooks will slide in at the top
          of the event list with a subtle animation.
        </p>
        <p className="mt-3 text-sm text-[var(--body)] leading-relaxed">
          The <strong className="text-[var(--ink)]">Live</strong> indicator at the top of the event feed shows whether
          your SSE connection is active (green pulsing dot) or disconnected (grey dot).
        </p>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Replay a Webhook",
            href: "/docs/getting-started/replay-webhook",
            description: "Learn how to replay captured webhooks to any target URL.",
          },
          {
            title: "Events (Core Concept)",
            href: "/docs/core-concepts/events",
            description: "Understand how events are stored and managed.",
          },
          {
            title: "Stripe Integration Guide",
            href: "/docs/guides/stripe-integration",
            description: "Complete guide to testing Stripe webhooks.",
          },
        ]}
      />
    </div>
  )
}
