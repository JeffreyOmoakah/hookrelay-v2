import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function EndpointsPage() {
  return (
    <div>
      <PageHeader
        title="Endpoints"
        description="Endpoints are the foundation of HookRelay. Each endpoint gives you a unique URL to capture incoming webhooks."
        badge="Core Concepts"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">What is an endpoint?</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          An endpoint is a named webhook capture URL. When you create an endpoint, HookRelay generates
          a unique URL using a random 12-character slug. This URL is permanent and cannot be changed.
        </p>
        <CodeBlock
          code="https://hookrelay.dev/hooks/{slug}"
          language="bash"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Endpoint lifecycle</h2>
        <ol className="mt-3 space-y-3 text-sm text-[var(--body)]">
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">1</span>
            <div>
              <strong className="text-[var(--ink)]">Create</strong> — give it a name, get a unique URL
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">2</span>
            <div>
              <strong className="text-[var(--ink)]">Capture</strong> — point services at the URL, webhooks are stored as events
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">3</span>
            <div>
              <strong className="text-[var(--ink)]">Inspect</strong> — view events in real-time, replay them, save as scenarios
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] ring-1 ring-[var(--hairline)] text-[var(--ink)]">4</span>
            <div>
              <strong className="text-[var(--ink)]">Delete</strong> — permanently removes the endpoint and all associated data
            </div>
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Data model</h2>
        <CodeBlock
          code={`CREATE TABLE endpoints (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug       TEXT UNIQUE NOT NULL,
    name       TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`}
          language="sql"
        />
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Field</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Type</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">id</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">UUID</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Unique identifier</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">user_id</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">UUID</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Owner of the endpoint</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">slug</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">TEXT</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Random 12-char token, forms the capture URL</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">name</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">TEXT</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Human-readable name</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">created_at</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">TIMESTAMPTZ</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Creation timestamp</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Plan limits</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Plan</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Endpoints</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Free</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">1</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Builder</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">5</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-[var(--ink)]">Team</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Unlimited</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout type="info" title="Cascade delete">
          Deleting an endpoint also deletes all events, replays, and scenarios associated with it.
          This cannot be undone.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Create an Endpoint",
            href: "/docs/getting-started/create-endpoint",
            description: "Step-by-step guide to creating endpoints.",
          },
          {
            title: "Endpoints API",
            href: "/docs/api-reference/endpoints-api",
            description: "Complete API reference.",
          },
        ]}
      />
    </div>
  )
}
