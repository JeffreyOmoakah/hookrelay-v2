import { PageHeader, Steps, Step, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function StripeIntegrationPage() {
  return (
    <div>
      <PageHeader
        title="Stripe Integration"
        description="Set up Stripe webhook testing with HookRelay. Capture payment events, replay them to your local server, and test edge cases."
        badge="Guide"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">Overview</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Stripe sends webhooks for payment events like <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">payment_intent.succeeded</code>,
          <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">invoice.payment_failed</code>, and more.
          HookRelay lets you capture these events, inspect them, replay them to your local server, and save edge cases as test scenarios.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Setup</h2>

        <Steps>
          <Step number={1} title="Create a HookRelay endpoint">
            <p>
              Go to your HookRelay dashboard and create a new endpoint called &quot;Stripe Webhooks&quot;.
              You&apos;ll get a capture URL like:
            </p>
            <CodeBlock
              code="https://hookrelay.dev/hooks/abc123xyz"
              language="bash"
            />
          </Step>

          <Step number={2} title="Add the webhook URL to Stripe">
            <p>
              In your Stripe Dashboard:
            </p>
            <ol className="mt-2 space-y-1.5 text-sm text-[var(--body)]">
              <li>1. Go to <strong className="text-[var(--ink)]">Developers → Webhooks</strong></li>
              <li>2. Click <strong className="text-[var(--ink)]">&quot;Add endpoint&quot;</strong></li>
              <li>3. Enter your HookRelay URL</li>
              <li>4. Select the events you want to listen to</li>
              <li>5. Click <strong className="text-[var(--ink)]">&quot;Add endpoint&quot;</strong></li>
            </ol>
            <Callout type="tip" title="Test mode">
              Use Stripe&apos;s test mode to send test webhooks without processing real payments.
            </Callout>
          </Step>

          <Step number={3} title="Trigger a test event">
            <p>
              You can trigger a test event from the Stripe Dashboard:
            </p>
            <ol className="mt-2 space-y-1.5 text-sm text-[var(--body)]">
              <li>1. Go to <strong className="text-[var(--ink)]">Developers → Webhooks</strong></li>
              <li>2. Click on your endpoint</li>
              <li>3. Click <strong className="text-[var(--ink)]">&quot;Send test webhook&quot;</strong></li>
              <li>4. Choose an event type (e.g., <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-xs font-mono">payment_intent.succeeded</code>)</li>
              <li>5. Click <strong className="text-[var(--ink)]">&quot;Send&quot;</strong></li>
            </ol>
            <p className="mt-2">
              Or use the Stripe CLI:
            </p>
            <CodeBlock
              code={`stripe trigger payment_intent.succeeded`}
              language="bash"
            />
          </Step>

          <Step number={4} title="View the captured event">
            <p>
              Go back to your HookRelay dashboard. You should see the Stripe webhook in the event list.
              Click on it to inspect the full payload, headers, and source IP.
            </p>
          </Step>

          <Step number={5} title="Replay to your local server">
            <p>
              In the Payload tab, enter your local server URL:
            </p>
            <CodeBlock
              code="http://localhost:3000/api/webhooks/stripe"
              language="bash"
            />
            <p className="mt-2">
              Click <strong className="text-[var(--ink)]">&quot;Replay original&quot;</strong> to send the exact Stripe payload to your local server.
            </p>
          </Step>

          <Step number={6} title="Test edge cases">
            <p>
              Edit the payload to test edge cases. For example, change a successful payment to a failed one:
            </p>
            <CodeBlock
              code={`{
  "id": "evt_test_123",
  "type": "payment_intent.payment_failed",
  "data": {
    "object": {
      "id": "pi_test_123",
      "amount": 2500,
      "status": "requires_payment_method",
      "last_payment_error": {
        "code": "card_declined",
        "message": "Your card was declined"
      }
    }
  }
}`}
              language="json"
            />
            <p className="mt-2">
              Click <strong className="text-[var(--ink)]">&quot;Replay modified&quot;</strong> to send the mutated payload.
              Then save it as a scenario for regression testing.
            </p>
          </Step>
        </Steps>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Common Stripe events</h2>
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
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">payment_intent.succeeded</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Payment was successful</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">payment_intent.payment_failed</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Payment attempt failed</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">invoice.paid</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Invoice was paid successfully</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">invoice.payment_failed</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Invoice payment attempt failed</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">customer.subscription.created</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">New subscription created</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">customer.subscription.deleted</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Subscription was canceled</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Capture a Webhook",
            href: "/docs/getting-started/capture-webhook",
            description: "Learn how to capture webhooks from any service.",
          },
          {
            title: "Mutating Payloads",
            href: "/docs/guides/mutate-payload",
            description: "Advanced guide to testing edge cases.",
          },
        ]}
      />
    </div>
  )
}
