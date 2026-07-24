import { PageHeader, RelatedLinks } from "@/components/docs"
import { Network, Zap, Shield, Globe } from "lucide-react"
import { TUNNEL_HOST } from "@/lib/config"

export default function TunnelsOverviewPage() {
  return (
    <div>
      <PageHeader
        title="Tunnels"
        description="Expose local services to the internet with secure, instant tunnels."
        badge="Tunnels"
      />

      <div className="mt-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Tunnels let you expose a local service (like a development server on{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">localhost:3000</code>)
          to the internet with a public URL. Perfect for webhook testing, demos, and previewing local work.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {/* How it works */}
        <div>
          <h2 className="text-lg font-semibold mb-4">How it works</h2>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] p-6">
            <div className="space-y-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-xs font-bold text-amber-400">
                  1
                </span>
                <div>
                  <strong className="text-foreground">Install the CLI</strong> and authenticate with your API key
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-xs font-bold text-amber-400">
                  2
                </span>
                <div>
                  <strong className="text-foreground">Run{" "}
                  <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">hookrelay tunnel 3000</code></strong>{" "}
                  to start a tunnel to your local port
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-xs font-bold text-amber-400">
                  3
                </span>
                <div>
                  <strong className="text-foreground">Get a public URL</strong> like{" "}
                  <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">{TUNNEL_HOST}/t/abc123</code>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-xs font-bold text-amber-400">
                  4
                </span>
                <div>
                  <strong className="text-foreground">Share the URL</strong> — any HTTP request is proxied to your local service
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Features</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-border/50 bg-card/50 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500/10">
                <Zap className="h-4.5 w-4.5 text-amber-400" />
              </div>
              <h3 className="mt-3 font-semibold text-foreground">Instant URLs</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                Get a public URL in seconds. No DNS configuration, no TLS certificates, no setup.
              </p>
            </div>

            <div className="rounded-lg border border-border/50 bg-card/50 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500/10">
                <Shield className="h-4.5 w-4.5 text-amber-400" />
              </div>
              <h3 className="mt-3 font-semibold text-foreground">Secure by default</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                All tunnels use HTTPS. API key authentication ensures only you can create tunnels.
              </p>
            </div>

            <div className="rounded-lg border border-border/50 bg-card/50 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500/10">
                <Network className="h-4.5 w-4.5 text-amber-400" />
              </div>
              <h3 className="mt-3 font-semibold text-foreground">Persistent connections</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                WebSocket-based with automatic reconnection. Handles network interruptions gracefully.
              </p>
            </div>

            <div className="rounded-lg border border-border/50 bg-card/50 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500/10">
                <Globe className="h-4.5 w-4.5 text-amber-400" />
              </div>
              <h3 className="mt-3 font-semibold text-foreground">Custom slugs</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                Paid plans can reserve custom slugs that persist across disconnects.
              </p>
            </div>
          </div>
        </div>

        {/* Free vs Paid */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Free vs Paid</h2>
          <div className="rounded-lg border border-border/50 bg-card/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border/50 bg-[#0a0a0a]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Feature</th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">Free</th>
                  <th className="px-4 py-3 text-center font-medium text-amber-400">Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                <tr>
                  <td className="px-4 py-3 text-foreground">Ephemeral slugs</td>
                  <td className="px-4 py-3 text-center text-muted-foreground">✓</td>
                  <td className="px-4 py-3 text-center text-muted-foreground">✓</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-foreground">Custom slugs</td>
                  <td className="px-4 py-3 text-center text-muted-foreground">—</td>
                  <td className="px-4 py-3 text-center text-amber-400">✓</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-foreground">Slug persistence</td>
                  <td className="px-4 py-3 text-center text-muted-foreground">Dies on disconnect</td>
                  <td className="px-4 py-3 text-center text-amber-400">Persists</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-foreground">Tunnel history</td>
                  <td className="px-4 py-3 text-center text-muted-foreground">—</td>
                  <td className="px-4 py-3 text-center text-amber-400">✓</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Use cases */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Use cases</h2>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-3">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <div>
                <strong className="text-foreground">Webhook testing:</strong> Expose your local dev server to receive real webhooks from third-party services like Stripe, GitHub, or Twilio.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <div>
                <strong className="text-foreground">Demos:</strong> Share a working demo of your local app with clients or teammates without deploying.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <div>
                <strong className="text-foreground">Preview environments:</strong> Test integrations end-to-end before deploying to staging.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <div>
                <strong className="text-foreground">Mobile testing:</strong> Test mobile apps against your local backend from a real device.
              </div>
            </div>
          </div>
        </div>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Tunnel Quick Start",
            href: "/docs/tunnels/quickstart",
            description: "Set up your first tunnel in 2 minutes.",
          },
          {
            title: "Tunnel API Reference",
            href: "/docs/tunnels/api",
            description: "Complete API documentation for tunnels.",
          },
        ]}
      />
    </div>
  )
}
