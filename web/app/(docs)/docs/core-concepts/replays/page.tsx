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
        <h2 className="text-lg font-semibold">How replays work</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Replays are processed asynchronously. When you trigger a replay:
        </p>
        <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">1</span>
            A replay record is created in the database (status: pending)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">2</span>
            An async job is enqueued in Redis
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">3</span>
            The worker fires the HTTP request to your target URL
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">4</span>
            The replay record is updated with the response
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">5</span>
            The result is streamed to your dashboard via SSE
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Original vs modified</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          You can replay a webhook in two ways:
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border/50 bg-card/50 p-4">
            <h3 className="text-sm font-semibold text-foreground">Replay original</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Sends the exact captured payload to the target URL. Uses the original{" "}
              <code className="rounded bg-secondary px-1 text-[10px] font-mono">raw_body</code>.
            </p>
          </div>
          <div className="rounded-lg border border-border/50 bg-card/50 p-4">
            <h3 className="text-sm font-semibold text-foreground">Replay modified</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Sends a mutated payload. Edit the JSON in the payload editor, then replay.
              Uses the <code className="rounded bg-secondary px-1 text-[10px] font-mono">modified_body</code> field.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Data model</h2>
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
        <div className="mt-4 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Field</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">target_url</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Where the replay was sent</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">modified_body</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Mutated payload (null = used original)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">status_code</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">HTTP status code from target (null until complete)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">response_body</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Response body from target (up to 64KB)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">duration_ms</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">How long the replay took in milliseconds</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">error</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Error message if replay failed</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Replay status</h2>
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
                <td className="px-4 py-2 text-xs text-muted-foreground">Queued and waiting to be processed</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">
                    success
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Completed successfully</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
                    failed
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Network error or non-2xx response</td>
              </tr>
              <tr>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center rounded border border-zinc-500/20 bg-zinc-500/10 px-2 py-0.5 text-xs font-medium text-zinc-400">
                    timeout
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Exceeded 10 second timeout</td>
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
