import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function ReplaysPage() {
  return (
    <div>
      <PageHeader
        title="Replays"
        description="Replays let you send captured webhooks to any target URL. Test edge cases by mutating payloads before replaying."
        badge="Core Concepts"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">How replays work</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Replays are processed asynchronously. When you trigger a replay:
        </p>
        <ol className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">1</span>
            A replay record is created in the database (status: pending)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">2</span>
            An async job is enqueued in Redis
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">3</span>
            The worker fires the HTTP request to your target URL
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">4</span>
            The replay record is updated with the response
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">5</span>
            The result is streamed to your dashboard via SSE
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Original vs modified</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          You can replay a webhook in two ways:
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-4">
            <h3 className="text-sm font-semibold text-[var(--ink)]">Replay original</h3>
            <p className="mt-2 text-xs text-[var(--body)] leading-relaxed">
              Sends the exact captured payload to the target URL. Uses the original{" "}
              <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-[10px] font-mono">raw_body</code>.
            </p>
          </div>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-4">
            <h3 className="text-sm font-semibold text-[var(--ink)]">Replay modified</h3>
            <p className="mt-2 text-xs text-[var(--body)] leading-relaxed">
              Sends a mutated payload. Edit the JSON in the payload editor, then replay.
              Uses the <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-[10px] font-mono">modified_body</code> field.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Data model</h2>
        <CodeBlock
          code={`CREATE TABLE replays (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id       UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    target_url     TEXT NOT NULL,
    modified_body  JSONB,
    status_code    INT,
    response_body  TEXT,
    duration_ms    INT,
    error          TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);`}
          language="sql"
        />
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Field</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">target_url</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Where the replay was sent</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">modified_body</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Mutated payload (null = used original)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">status_code</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">HTTP status code from target (null until complete)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">response_body</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Response body from target (up to 64KB)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">duration_ms</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">How long the replay took in milliseconds</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">error</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Error message if replay failed</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Replay status</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Status</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-[var(--warning)]/20 bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--warning-deep)]">
                    pending
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Queued and waiting to be processed</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-xs font-medium text-[var(--cyan-deep)]">
                    success
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Completed successfully</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-[var(--error)]/20 bg-[var(--error-soft)] px-2 py-0.5 text-xs font-medium text-[var(--error)]">
                    failed
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Network error or non-2xx response</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-[var(--hairline)] bg-[var(--canvas-soft-2)] px-2 py-0.5 text-xs font-medium text-[var(--mute)]">
                    timeout
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Exceeded 10 second timeout</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout type="info" title="Timeout limit">
          Replays have a 10 second timeout. If the target URL doesn&apos;t respond within 10 seconds,
          the replay is marked as timed out.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Replay a Webhook",
            href: "/docs/getting-started/replay-webhook",
            description: "Step-by-step guide to replaying webhooks.",
          },
          {
            title: "Replays API",
            href: "/docs/api-reference/replays-api",
            description: "Complete API reference.",
          },
        ]}
      />
    </div>
  )
}
