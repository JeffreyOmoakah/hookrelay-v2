import { PageHeader, APIEndpoint, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function APIKeysAPIPage() {
  return (
    <div>
      <PageHeader
        title="API Keys API"
        description="Create, list, and revoke API keys for CI/CD integration."
        badge="API Reference"
      />

      <APIEndpoint
        method="GET"
        path="/api/v1/keys"
        description="List all API keys for the authenticated user. Returns key metadata but not the full key value."
        auth="session"
        responseBody={{
          code: `[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "CI Production",
    "prefix": "hr_live_abc123",
    "last_used": "2025-01-15T10:30:00Z",
    "created_at": "2025-01-01T00:00:00Z"
  }
]`,
        }}
      />

      <APIEndpoint
        method="POST"
        path="/api/v1/keys"
        description="Create a new API key. The full key is only returned in this response — it cannot be retrieved later."
        auth="session"
        requestBody={{
          code: `{
  "name": "CI Production"
}`,
        }}
        responseBody={{
          code: `{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "CI Production",
  "key": "hr_live_abc123def456ghi789jkl012mno345pqr678stu901vwx234",
  "prefix": "hr_live_abc123",
  "created_at": "2025-01-15T10:30:00Z"
}`,
        }}
      />

      <Callout type="warning" title="Copy your key immediately">
        The full API key (in the <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-xs font-mono">key</code> field) is only shown once
        at creation time. After this response, you can only see the prefix (first 8 characters).
      </Callout>

      <APIEndpoint
        method="DELETE"
        path="/api/v1/keys/{id}"
        description="Revoke an API key. The key will immediately stop working."
        auth="session"
        parameters={[
          {
            name: "id",
            type: "UUID",
            required: true,
            description: "API key ID",
          },
        ]}
      />

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Using API keys</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Pass the API key in the <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">Authorization</code> header:
        </p>
        <CodeBlock
          code={`curl -X POST https://hookrelay.dev/api/v1/endpoints/{id}/run-all \\
  -H "Authorization: Bearer hr_live_abc123def456ghi789jkl012mno345pqr678stu901vwx234" \\
  -H "Content-Type: application/json" \\
  -d '{"target_url": "https://staging.myapp.com/webhooks"}'`}
          language="bash"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Key format</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          API keys have the format <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">hr_live_</code> followed by
          32 random bytes encoded as base64url.
        </p>
        <CodeBlock
          code="hr_live_abc123def456ghi789jkl012mno345pqr678stu901vwx234"
          language="bash"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Security</h2>
        <ul className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            API keys are stored as bcrypt hashes (cost 12) — the full key is never stored in plaintext
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Only the first 8 characters (prefix) are stored in plaintext for fast lookup
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Revoked keys are immediately invalidated
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            Never commit API keys to your repository — use environment variables or secrets management
          </li>
        </ul>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Authentication",
            href: "/docs/api-reference/authentication",
            description: "Learn about session and API key auth.",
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
