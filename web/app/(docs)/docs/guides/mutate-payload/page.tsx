import { PageHeader, Steps, Step, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function MutatePayloadPage() {
  return (
    <div>
      <PageHeader
        title="Mutating Payloads"
        description="Learn how to modify captured webhook payloads to test edge cases, error handling, and different scenarios."
        badge="Guide"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">Why mutate payloads?</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Third-party services send webhooks based on real events, which means you can&apos;t always control
          what data they send. But you need to test how your application handles:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Error conditions (payment failures, timeouts, etc.)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Edge cases (large amounts, special characters, missing fields)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Different event types (success vs failure, different statuses)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Regression testing (ensuring fixes work for known issues)
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">How to mutate</h2>

        <Steps>
          <Step number={1} title="Capture a webhook">
            <p>
              First, capture a real webhook from your third-party service. This gives you the base payload
              to work with.
            </p>
          </Step>

          <Step number={2} title="Open the event detail">
            <p>
              Click on the event in your dashboard to open the detail panel. Go to the <strong className="text-[var(--ink)]">Payload</strong> tab.
            </p>
          </Step>

          <Step number={3} title="Edit the JSON">
            <p>
              The payload editor is fully editable. Change any field you want:
            </p>
            <CodeBlock
              code={`// Original
{
  "type": "payment.succeeded",
  "amount": 2500,
  "currency": "usd"
}

// Mutated to test failure
{
  "type": "payment.failed",
  "amount": 2500,
  "currency": "usd",
  "error": {
    "code": "insufficient_funds",
    "message": "The card has insufficient funds"
  }
}`}
              language="json"
            />
          </Step>

          <Step number={4} title="Replay modified">
            <p>
              Enter your target URL and click <strong className="text-[var(--ink)]">&quot;Replay modified&quot;</strong>.
              HookRelay will send your mutated payload to the target.
            </p>
          </Step>

          <Step number={5} title="Save as scenario (optional)">
            <p>
              If this mutated payload is useful for testing, click <strong className="text-[var(--ink)]">&quot;Save as scenario&quot;</strong>.
              Give it a name and description, and it&apos;s saved to your endpoint&apos;s scenario list.
            </p>
          </Step>
        </Steps>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Common mutation patterns</h2>

        <h3 className="mt-4 text-sm font-semibold">Testing error handling</h3>
        <CodeBlock
          code={`// Change status from success to failure
{
  "status": "failed",
  "error": {
    "code": "card_declined",
    "message": "Your card was declined"
  }
}`}
          language="json"
        />

        <h3 className="mt-4 text-sm font-semibold">Testing edge cases</h3>
        <CodeBlock
          code={`// Test with very large amount
{
  "amount": 999999999,
  "currency": "usd"
}

// Test with special characters
{
  "customer_name": "O'Brien & Sons <LLC>",
  "email": "test+special@example.com"
}

// Test with missing optional fields
{
  "amount": 2500
  // currency field missing
}`}
          language="json"
        />

        <h3 className="mt-4 text-sm font-semibold">Testing different event types</h3>
        <CodeBlock
          code={`// Change event type
{
  "type": "invoice.payment_failed",
  "data": {
    "object": {
      "id": "in_test_123",
      "amount_due": 5000,
      "attempt_count": 3
    }
  }
}`}
          language="json"
        />
      </div>

      <div className="mt-8">
        <Callout type="tip" title="JSON validation">
          The payload editor validates JSON in real-time. If your JSON is invalid, the &quot;Replay modified&quot;
          button will be disabled until you fix the syntax.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Best practices</h2>
        <ul className="mt-3 space-y-3 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Start with real data</strong> — capture a real webhook first, then mutate it. This ensures your payload structure is correct.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Test one thing at a time</strong> — change one field at a time to isolate what&apos;s being tested.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Save useful mutations</strong> — if a mutation reveals a bug or tests an important edge case, save it as a scenario.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Use descriptive names</strong> — when saving scenarios, use names like &quot;Payment failed - insufficient funds&quot; instead of &quot;Test 1&quot;.</span>
          </li>
        </ul>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Replay a Webhook",
            href: "/docs/getting-started/replay-webhook",
            description: "Learn the basics of replaying webhooks.",
          },
          {
            title: "Scenarios",
            href: "/docs/core-concepts/scenarios",
            description: "Save mutations as test scenarios.",
          },
        ]}
      />
    </div>
  )
}
