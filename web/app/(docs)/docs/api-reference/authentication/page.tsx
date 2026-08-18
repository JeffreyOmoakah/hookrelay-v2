import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function AuthenticationPage() {
  return (
    <div>
      <PageHeader
        title="Authentication"
        description="HookRelay supports two authentication methods: session cookies for the dashboard and API keys for CI/CD."
        badge="API Reference"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">Session authentication</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Session authentication is used by the dashboard. It uses HTTP-only cookies to maintain
          your session. Sessions expire after 30 days.
        </p>

        <h3 className="mt-4 text-sm font-semibold">Login</h3>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com", "password": "yourpassword"}'`}
          language="bash"
        />
        <p className="mt-2 text-sm text-[var(--body)]">Response:</p>
        <CodeBlock
          code={`{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "you@example.com",
  "plan": "free",
  "created_at": "2025-01-15T10:30:00Z"
}`}
          language="json"
        />
        <p className="mt-2 text-sm text-[var(--body)]">
          The response includes a <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">Set-Cookie</code> header
          with the <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">session_token</code>. Include this cookie
          in subsequent requests.
        </p>

        <h3 className="mt-4 text-sm font-semibold">Using the session</h3>
        <CodeBlock
          code={`curl https://hookrelay.dev/api/v1/endpoints \\
  -H "Cookie: session_token=YOUR_SESSION_TOKEN"`}
          language="bash"
        />

        <h3 className="mt-4 text-sm font-semibold">Check current user</h3>
        <CodeBlock
          code={`curl https://hookrelay.dev/auth/me \\
  -H "Cookie: session_token=YOUR_SESSION_TOKEN"`}
          language="bash"
        />

        <h3 className="mt-4 text-sm font-semibold">Logout</h3>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/auth/logout \\
  -H "Cookie: session_token=YOUR_SESSION_TOKEN"`}
          language="bash"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">API key authentication</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          API keys are used for CI/CD integration. They don&apos;t expire and can be revoked at any time.
        </p>

        <h3 className="mt-4 text-sm font-semibold">Creating an API key</h3>
        <p className="mt-2 text-sm text-[var(--body)]">
          Go to <strong className="text-[var(--ink)]">Settings → API Keys</strong> in the dashboard and click &quot;Create new key&quot;.
          Give it a name and click &quot;Create&quot;.
        </p>
        <Callout type="warning" title="Copy your key immediately">
          The full API key is only shown once at creation time. After you dismiss the dialog,
          you can only see the prefix (first 8 characters).
        </Callout>

        <h3 className="mt-4 text-sm font-semibold">Using an API key</h3>
        <p className="mt-2 text-sm text-[var(--body)]">
          Pass the API key in the <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">Authorization</code> header:
        </p>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/endpoints/{id}/run-all \\
  -H "Authorization: Bearer hr_live_YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"target_url": "https://staging.myapp.com/webhooks"}'`}
          language="bash"
        />

        <h3 className="mt-4 text-sm font-semibold">Key format</h3>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          API keys have the format <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">hr_live_...</code> followed by
          32 random bytes encoded as base64url. Example:
        </p>
        <CodeBlock
          code="hr_live_abc123def456ghi789jkl012mno345pqr678stu901vwx234"
          language="bash"
        />

        <h3 className="mt-4 text-sm font-semibold">Revoking a key</h3>
        <p className="mt-2 text-sm text-[var(--body)]">
          Go to <strong className="text-[var(--ink)]">Settings → API Keys</strong> and click &quot;Revoke&quot; next to the key you want to revoke.
          The key will immediately stop working.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Which routes accept API keys?</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          API keys can be used on these routes:
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Route</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">POST /api/v1/endpoints/{`{id}`}/run-all</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Bulk run all scenarios</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">POST /api/v1/scenarios/{`{id}`}/run</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Run a single scenario</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">GET /api/v1/endpoints/{`{id}`}/scenarios</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">List scenarios for an endpoint</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout type="info" title="Session-only routes">
          Routes for creating/deleting endpoints, events, replays, and API keys require session authentication.
          API keys are only for running scenarios from CI.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "API Keys API",
            href: "/docs/api-reference/api-keys-api",
            description: "Complete API reference for API key operations.",
          },
          {
            title: "CI Integration",
            href: "/docs/guides/ci-integration",
            description: "Guide to using API keys in CI.",
          },
        ]}
      />
    </div>
  )
}
