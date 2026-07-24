import { PageHeader, RelatedLinks } from "@/components/docs"
import { API_URL } from "@/lib/config"

export default function TunnelsAPIPage() {
  return (
    <div>
      <PageHeader
        title="Tunnel API Reference"
        description="Complete API documentation for managing tunnels programmatically."
        badge="API Reference"
      />

      <div className="mt-6 space-y-8">
        {/* Authentication */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Authentication</h2>
          <p className="text-sm text-muted-foreground mb-3">
            All tunnel API endpoints require authentication via session cookie or API key.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] p-4">
            <code className="text-xs font-mono text-muted-foreground">
              <span className="text-primary">Authorization:</span>{" "}
              <span className="text-foreground">Bearer hr_live_••••••••••••••••</span>
            </code>
          </div>
        </div>

        {/* List tunnels */}
        <div>
          <h2 className="text-lg font-semibold mb-3">List tunnels</h2>
          <p className="text-sm text-muted-foreground mb-3">
            Returns all tunnels (ephemeral and reserved) for the authenticated user.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <span className="text-xs font-mono text-muted-foreground">HTTP</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <span className="text-primary">GET</span>{" "}
              <span className="text-foreground">/api/v1/tunnels</span>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Response</h3>
            <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
              <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
                <span className="text-xs font-mono text-muted-foreground">200 OK</span>
              </div>
              <pre className="p-4 font-mono text-xs text-muted-foreground overflow-x-auto">
{`[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "660e8400-e29b-41d4-a716-446655440001",
    "slug": "abc123xyz",
    "custom": false,
    "status": "active",
    "local_port_hint": 3000,
    "last_connected_at": "2025-01-15T10:30:00Z",
    "last_disconnected_at": null,
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-15T10:30:00Z"
  },
  {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "user_id": "660e8400-e29b-41d4-a716-446655440001",
    "slug": "my-app",
    "custom": true,
    "status": "inactive",
    "local_port_hint": 8080,
    "last_connected_at": "2025-01-14T09:00:00Z",
    "last_disconnected_at": "2025-01-14T17:30:00Z",
    "created_at": "2025-01-10T08:00:00Z",
    "updated_at": "2025-01-14T17:30:00Z"
  }
]`}
              </pre>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Response fields</h3>
            <div className="rounded-lg border border-border/50 bg-card/50 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="border-b border-border/50 bg-[#0a0a0a]">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Field</th>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Type</th>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-foreground">id</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">UUID</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Unique tunnel identifier</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-foreground">slug</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">string</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Tunnel slug (part of public URL)</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-foreground">custom</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">boolean</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">True if this is a reserved custom slug</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-foreground">status</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">string</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">&quot;active&quot; or &quot;inactive&quot;</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-foreground">local_port_hint</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">integer | null</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Last-seen local port (informational)</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-foreground">last_connected_at</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">timestamp | null</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Last connection time</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-foreground">last_disconnected_at</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">timestamp | null</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Last disconnection time</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Reserve custom slug */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Reserve custom slug</h2>
          <p className="text-sm text-muted-foreground mb-3">
            Reserve a custom slug that persists across disconnects. Requires a paid plan.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <span className="text-xs font-mono text-muted-foreground">HTTP</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <span className="text-primary">POST</span>{" "}
              <span className="text-foreground">/api/v1/tunnels/reserve</span>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Request body</h3>
            <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
              <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
                <span className="text-xs font-mono text-muted-foreground">application/json</span>
              </div>
              <pre className="p-4 font-mono text-xs text-muted-foreground overflow-x-auto">
{`{
  "slug": "my-app"  // optional, server generates if empty
}`}
              </pre>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Response</h3>
            <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
              <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
                <span className="text-xs font-mono text-muted-foreground">201 Created</span>
              </div>
              <pre className="p-4 font-mono text-xs text-muted-foreground overflow-x-auto">
{`{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "660e8400-e29b-41d4-a716-446655440001",
  "slug": "my-app",
  "custom": true,
  "status": "inactive",
  "local_port_hint": null,
  "last_connected_at": null,
  "last_disconnected_at": null,
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z"
}`}
              </pre>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Error responses</h3>
            <div className="rounded-lg border border-border/50 bg-card/50 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="border-b border-border/50 bg-[#0a0a0a]">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-red-400">402</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Payment required — free plan cannot reserve slugs</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-red-400">409</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Slug already reserved by another user</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono text-xs text-red-400">422</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">Invalid slug format (only lowercase letters, numbers, hyphens)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Revoke tunnel */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Revoke tunnel</h2>
          <p className="text-sm text-muted-foreground mb-3">
            Permanently revoke a reserved custom slug. This cannot be undone.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <span className="text-xs font-mono text-muted-foreground">HTTP</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <span className="text-primary">DELETE</span>{" "}
              <span className="text-foreground">/api/v1/tunnels/{"{id}"}</span>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Response</h3>
            <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
              <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
                <span className="text-xs font-mono text-muted-foreground">204 No Content</span>
              </div>
              <div className="p-4 text-xs text-muted-foreground">
                Empty response body on success.
              </div>
            </div>
          </div>
        </div>

        {/* WebSocket connection */}
        <div>
          <h2 className="text-lg font-semibold mb-3">WebSocket connection</h2>
          <p className="text-sm text-muted-foreground mb-3">
            The CLI agent connects via WebSocket to establish a tunnel. This endpoint is used internally by the CLI and is not intended for direct use.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <span className="text-xs font-mono text-muted-foreground">WebSocket</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <span className="text-primary">GET</span>{" "}
              <span className="text-foreground">/api/v1/tunnels/connect</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Authentication: API key via <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">Authorization: Bearer hr_live_...</code> header during WebSocket handshake.
          </p>
        </div>

        {/* Public proxy */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Public proxy endpoint</h2>
          <p className="text-sm text-muted-foreground mb-3">
            Once a tunnel is active, any HTTP request to the public URL is proxied to the connected agent.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <span className="text-xs font-mono text-muted-foreground">HTTP</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <span className="text-primary">ANY</span>{" "}
              <span className="text-foreground">{API_URL}/t/&#123;slug&#125;/*</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Supports all HTTP methods (GET, POST, PUT, DELETE, PATCH, etc.). Request headers, body, and query parameters are forwarded to the local service. Response is streamed back to the caller.
          </p>
        </div>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Tunnels Overview",
            href: "/docs/tunnels",
            description: "Learn more about tunnels and use cases.",
          },
          {
            title: "Tunnel Quick Start",
            href: "/docs/tunnels/quickstart",
            description: "Set up your first tunnel in 2 minutes.",
          },
        ]}
      />
    </div>
  )
}
