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
        <h2 className="display-sm text-[var(--ink)]">Base URL</h2>
        <CodeBlock
          code="https://hookrelay.dev/api/v1"
          language="bash"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Authentication</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          HookRelay supports two authentication methods:
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-4">
            <h3 className="text-sm font-semibold text-[var(--ink)]">Session Cookie</h3>
            <p className="mt-2 text-xs text-[var(--body)] leading-relaxed">
              Used by the dashboard. Authenticate via <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-[10px] font-mono">/auth/login</code> and
              include the <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-[10px] font-mono">session_token</code> cookie.
            </p>
          </div>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-4">
            <h3 className="text-sm font-semibold text-[var(--ink)]">API Key</h3>
            <p className="mt-2 text-xs text-[var(--body)] leading-relaxed">
              Used for CI/CD. Pass in the <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-[10px] font-mono">Authorization</code> header
              as <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-[10px] font-mono">Bearer hr_live_...</code>
            </p>
          </div>
        </div>
        <Callout type="info" title="Learn more">
          See the <a href="/docs/api-reference/authentication" className="text-[var(--link)] hover:underline">Authentication</a> page for details.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">API endpoints</h2>

        <div className="mt-4 space-y-6">
          {/* Auth */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">Authentication</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/auth/register</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/auth/login</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/auth/logout</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--link)]/20 bg-[var(--link-bg-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--link)]">GET</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/auth/me</code>
              </div>
            </div>
          </div>

          {/* Endpoints */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">Endpoints</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--link)]/20 bg-[var(--link-bg-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--link)]">GET</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/endpoints</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/endpoints</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--error)]/20 bg-[var(--error-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--error)]">DELETE</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/endpoints/{`{id}`}</code>
              </div>
            </div>
          </div>

          {/* Events */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">Events</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--link)]/20 bg-[var(--link-bg-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--link)]">GET</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/endpoints/{`{id}`}/events</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--link)]/20 bg-[var(--link-bg-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--link)]">GET</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/events/{`{id}`}</code>
              </div>
            </div>
          </div>

          {/* Replays */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">Replays</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--link)]/20 bg-[var(--link-bg-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--link)]">GET</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/events/{`{id}`}/replays</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/events/{`{id}`}/replay</code>
              </div>
            </div>
          </div>

          {/* Scenarios */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">Scenarios</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--link)]/20 bg-[var(--link-bg-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--link)]">GET</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/endpoints/{`{id}`}/scenarios</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/scenarios</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--error)]/20 bg-[var(--error-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--error)]">DELETE</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/scenarios/{`{id}`}</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/scenarios/{`{id}`}/run</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/endpoints/{`{id}`}/run-all</code>
              </div>
            </div>
          </div>

          {/* API Keys */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">API Keys</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--link)]/20 bg-[var(--link-bg-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--link)]">GET</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/keys</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--cyan)]/20 bg-[var(--cyan-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--cyan-deep)]">POST</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/keys</code>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
                <span className="inline-flex items-center rounded border border-[var(--error)]/20 bg-[var(--error-soft)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--error)]">DELETE</span>
                <code className="flex-1 font-mono text-xs text-[var(--ink)]">/api/v1/keys/{`{id}`}</code>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Error handling</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          All errors return a JSON object with an <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">error</code> field:
        </p>
        <CodeBlock
          code={`{
  "error": "invalid request body: unexpected end of JSON input"
}`}
          language="json"
        />
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Status</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">400</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Bad request (invalid JSON, missing fields)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">401</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Unauthorized (missing or invalid session/API key)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">404</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Not found (endpoint, event, scenario not found)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">409</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Conflict (email already in use)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">500</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Internal server error</td>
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
