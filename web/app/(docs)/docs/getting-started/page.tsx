import { PageHeader, Steps, Step, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function GettingStartedPage() {
  return (
    <div>
      <PageHeader
        title="Quick Start"
        description="Get up and running with HookRelay in under 5 minutes. By the end of this guide, you&apos;ll have a live webhook capture URL and have replayed your first event."
        badge="Getting Started"
      />

      <div className="prose-invert">
        <h2 className="display-sm text-[var(--ink)]">What you&apos;ll learn</h2>
        <ul className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            How to create your first endpoint
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            How to capture a webhook from any source
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            How to replay a webhook to your local server
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            How to mutate a payload before replaying
          </li>
        </ul>
      </div>

      <div className="mt-10">
        <h2 className="display-sm text-[var(--ink)]">Step-by-step</h2>

        <Steps>
          <Step number={1} title="Sign up and create an endpoint">
            <p>
              Go to <a href="/auth/register" className="text-[var(--link)] hover:underline">hookrelay.dev/register</a> and create an account.
              Once signed in, you&apos;ll land on your dashboard.
            </p>
            <p className="mt-2">
              Click <strong>&quot;New Endpoint&quot;</strong> and give it a name like &quot;Stripe Test&quot;.
              HookRelay will generate a unique capture URL for you:
            </p>
            <CodeBlock
              code="https://hookrelay.dev/hooks/abc123xyz"
              language="bash"
            />
            <Callout type="tip" title="Your URL is unique">
              Every endpoint gets a random 12-character slug. This URL is yours — share it with
              any third-party service to start capturing webhooks.
            </Callout>
          </Step>

          <Step number={2} title="Send a test webhook">
            <p>
              Open a terminal and send a POST request to your capture URL:
            </p>
            <CodeBlock
              code={`curl -X POST https://hookrelay.dev/hooks/abc123xyz \\
  -H "Content-Type: application/json" \\
  -d '{"type":"payment.succeeded","amount":2500}'`}
              language="bash"
            />
            <p className="mt-2">
              Go back to your dashboard and click <strong>&quot;View Events&quot;</strong> on your endpoint.
              You should see the webhook appear in real-time.
            </p>
          </Step>

          <Step number={3} title="Inspect the captured event">
            <p>
              Click on the event row to open the detail panel. You&apos;ll see:
            </p>
            <ul className="mt-2 space-y-1 text-sm text-[var(--body)]">
              <li><strong className="text-[var(--ink)]">Payload tab</strong> — the JSON body, editable</li>
              <li><strong className="text-[var(--ink)]">Headers tab</strong> — all HTTP headers from the request</li>
              <li><strong className="text-[var(--ink)]">Replays tab</strong> — history of all replays for this event</li>
            </ul>
          </Step>

          <Step number={4} title="Replay the webhook">
            <p>
              In the Payload tab, enter a target URL where you want to replay the webhook.
              This could be your local development server:
            </p>
            <CodeBlock
              code="http://localhost:3000/api/webhooks"
              language="bash"
            />
            <p className="mt-2">
              Click <strong>&quot;Replay original&quot;</strong> to send the exact captured payload,
              or <strong>&quot;Replay modified&quot;</strong> to send the (potentially edited) payload from the editor.
            </p>
            <Callout type="info" title="Async replays">
              Replays are processed asynchronously. You&apos;ll see a pending indicator that updates
              in real-time via Server-Sent Events when the replay completes.
            </Callout>
          </Step>

          <Step number={5} title="Mutate and replay">
            <p>
              Edit the JSON payload in the editor to test edge cases. For example, change
              the amount to test a different payment value:
            </p>
            <CodeBlock
              code={`{
  "type": "payment.failed",
  "amount": 9999,
  "reason": "insufficient_funds"
}`}
              language="json"
            />
            <p className="mt-2">
              Click <strong>&quot;Replay modified&quot;</strong> to send your mutated payload to the target URL.
            </p>
          </Step>
        </Steps>
      </div>

      <div className="mt-10 rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-2 p-6">
        <h3 className="font-semibold">What&apos;s next?</h3>
        <p className="mt-2 text-sm text-[var(--body)]">
          Now that you&apos;ve captured and replayed your first webhook, explore the core concepts
          to understand how endpoints, events, and scenarios work together.
        </p>
        <div className="mt-4 flex gap-3">
          <a
            href="/docs/core-concepts"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--link)] hover:underline"
          >
            Core Concepts →
          </a>
        </div>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Create an Endpoint",
            href: "/docs/getting-started/create-endpoint",
            description: "Detailed guide to creating and managing endpoints.",
          },
          {
            title: "Capture a Webhook",
            href: "/docs/getting-started/capture-webhook",
            description: "How to point Stripe, GitHub, and other services at HookRelay.",
          },
          {
            title: "Replay a Webhook",
            href: "/docs/getting-started/replay-webhook",
            description: "Deep dive into replaying and mutating payloads.",
          },
        ]}
      />
    </div>
  )
}
