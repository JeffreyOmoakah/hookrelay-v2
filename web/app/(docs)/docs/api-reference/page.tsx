import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function APIReferencePage() {
  return (
    <div>
      <PageHeader
        title="API Reference"
        description="Complete API documentation for HookRelay. All endpoints return JSON and use standard HTTP status codes."
        badge="API Reference"
      />

      <div className="mt-6">
        <h2 className="text-lg font-semibold">Base URL</h2>
        <CodeBlock
          code="https://hookrelay.dev/api/v1"
          language="bash"
        />
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Authentication</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          HookRelay supports two authentication methods:
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border/50 bg-card/50 p-4">
            <h3 className="text-sm font-semibold text-foreground">Session Cookie</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Used by the dashboard. Authenticate via <code className="rounded bg-secondary px-1 text-[10px] font-mono">/auth/login</code> and
              include the <code className="rounded bg-secondary px-1 text-[10px] font-mono">session_token</code> cookie.
            </p>
          </div>
          <div className="rounded-lg border border-border/50 bg-card/50 p-4">
            <h3 className="text-sm font-semibold text-foreground">API Key</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Used for CI/CD. Pass in the <code className="rounded bg-secondary px-1 text-[10px] font-mono">Authorization</code> header
              as <code className="rounded bg-secondary px-1 text-[10px] font-mono">Bearer hr_live_...</code>
            </p>
          </div>
        </div>
        <Callout type="info" title="Learn more">
          See the <a href="/docs/api-reference/authentication" className="text-primary hover:underline">Authentication</a> page for details.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">API endpoints</h2>

        <div className="mt-4 space-y-6">
          {/* Auth */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Authentication</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/auth/register</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/auth/login</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/auth/logout</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-400">GET</span>
                <code className="flex-1 font-mono text-xs text-foreground">/auth/me</code>
              </div>
            </div>
          </div>

          {/* Endpoints */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Endpoints</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-400">GET</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/endpoints</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/endpoints</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-red-400">DELETE</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/endpoints/{`{id}`}</code>
              </div>
            </div>
          </div>

          {/* Events */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Events</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-400">GET</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/endpoints/{`{id}`}/events</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-400">GET</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/events/{`{id}`}</code>
              </div>
            </div>
          </div>

          {/* Replays */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Replays</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-400">GET</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/events/{`{id}`}/replays</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/events/{`{id}`}/replay</code>
              </div>
            </div>
          </div>

          {/* Scenarios */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Scenarios</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-400">GET</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/endpoints/{`{id}`}/scenarios</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/scenarios</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-red-400">DELETE</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/scenarios/{`{id}`}</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/scenarios/{`{id}`}/run</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/endpoints/{`{id}`}/run-all</code>
              </div>
            </div>
          </div>

          {/* API Keys */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">API Keys</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-400">GET</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/keys</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-green-400">POST</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/keys</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card/50 px-3 py-2">
                <span className="inline-flex items-center rounded border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-red-400">DELETE</span>
                <code className="flex-1 font-mono text-xs text-foreground">/api/v1/keys/{`{id}`}</code>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Error handling</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          All errors return a JSON object with an <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">error</code> field:
        </p>
        <CodeBlock
          code={`{
  "error": "invalid request body: unexpected end of JSON input"
}`}
          language="json"
        />
        <div className="mt-4 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">400</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Bad request (invalid JSON, missing fields)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">401</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Unauthorized (missing or invalid session/API key)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">404</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Not found (endpoint, event, scenario not found)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">409</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Conflict (email already in use)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">500</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Internal server error</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Authentication",
            href: "/docs/api-reference/authentication",
            description: "Learn about session and API key auth.",
          },
          {
            title: "Quick Start",
            href: "/docs/getting-started",
            description: "Get up and running in 5 minutes.",
          },
        ]}
      />
    </div>
  )
}
