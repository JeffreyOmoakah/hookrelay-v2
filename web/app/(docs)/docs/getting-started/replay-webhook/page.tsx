import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function ReplayWebhookPage() {
  return (
    <div>
      <PageHeader
        title="Replay a Webhook"
        description="Replay captured webhooks to any target URL. Test edge cases by mutating payloads before replaying."
        badge="Getting Started"
      />

      <div className="mt-6">
        <h2 className="text-lg font-semibold">How replay works</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          When you replay a webhook, HookRelay:
        </p>
        <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">1</span>
            Creates a replay record in the database (status: pending)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">2</span>
            Enqueues an async job in the Redis queue
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">3</span>
            The worker fires the HTTP request to your target URL with the original or modified payload
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">4</span>
            Updates the replay record with the response (status code, body, duration)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">5</span>
            Streams the result back to your dashboard via SSE
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Replaying via the Dashboard</h2>
        <ol className="mt-3 space-y-3 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">1</span>
            <span>Go to your endpoint view and click on an event to open the detail panel</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">2</span>
            <span>In the <strong className="text-foreground">Payload</strong> tab, enter your target URL (e.g., <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">http://localhost:3000/webhooks</code>)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">3</span>
            <span>Click <strong className="text-foreground">&quot;Replay original&quot;</strong> to send the exact captured payload, or edit the JSON and click <strong className="text-foreground">&quot;Replay modified&quot;</strong></span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">4</span>
            <span>Watch the replay status update in real-time</span>
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Replaying via the API</h2>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/events/{event_id}/replay \\
  -H "Cookie: session_token=YOUR_SESSION" \\
  -H "Content-Type: application/json" \\
  -d '{
    "target_url": "http://localhost:3000/webhooks"
  }'`}
          language="bash"
        />

        <div className="mt-4">
          <p className="text-sm text-muted-foreground">Response:</p>
          <CodeBlock
            code={`{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "event_id": "660e8400-e29b-41d4-a716-446655440000",
  "target_url": "http://localhost:3000/webhooks",
  "status": "pending",
  "created_at": "2025-01-15T10:30:00Z"
}`}
            language="json"
          />
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Mutating payloads</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          One of HookRelay&apos;s most powerful features is the ability to mutate a payload before replaying it.
          This lets you test edge cases without waiting for the third-party service to send them.
        </p>

        <h3 className="mt-4 text-sm font-semibold">Example: Testing a failed payment</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Original captured payload:
        </p>
        <CodeBlock
          code={`{
  "type": "payment.succeeded",
  "amount": 2500,
  "currency": "usd"
}`}
          language="json"
        />
        <p className="mt-3 text-sm text-muted-foreground">
          Mutated payload to test failure handling:
        </p>
        <CodeBlock
          code={`{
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
        <p className="mt-3 text-sm text-muted-foreground">
          Edit the JSON in the payload editor, then click <strong className="text-foreground">&quot;Replay modified&quot;</strong>.
          Your local server will receive the mutated payload, letting you verify your error handling works.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Replay status</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Each replay has a status that updates in real-time:
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-yellow-500/20 bg-yellow-500/10 px-2 py-0.5 text-xs font-medium text-yellow-400">
                    pending
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Replay is queued and waiting to be processed</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">
                    success
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Replay completed successfully (2xx response)</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
                    failed
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Replay failed (non-2xx response or network error)</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-zinc-500/20 bg-zinc-500/10 px-2 py-0.5 text-xs font-medium text-zinc-400">
                    timeout
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Replay timed out (10 second limit)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Replay history</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Every replay is stored in the <strong className="text-foreground">Replays</strong> tab of the event detail panel.
          You can see the full history of replays for each event, including:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Target URL
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Status (pending, success, failed, timeout)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Response status code
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Duration in milliseconds
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            Timestamp
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <Callout type="tip" title="Local development">
          Use HookRelay to test webhooks against your local development server. Set the target URL
          to <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">http://localhost:3000/webhooks</code> and replay
          captured webhooks to verify your handler works correctly.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Mutating Payloads",
            href: "/docs/guides/mutate-payload",
            description: "Advanced guide to mutating payloads for testing edge cases.",
          },
          {
            title: "Replays (Core Concept)",
            href: "/docs/core-concepts/replays",
            description: "Understand how replays work under the hood.",
          },
          {
            title: "Replays API",
            href: "/docs/api-reference/replays-api",
            description: "Complete API reference for replay operations.",
          },
        ]}
      />
    </div>
  )
}
