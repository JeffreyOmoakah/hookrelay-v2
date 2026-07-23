import { PageHeader, RelatedLinks } from "@/components/docs"
import { Terminal, Copy, Check } from "lucide-react"

export default function TunnelsQuickstartPage() {
  return (
    <div>
      <PageHeader
        title="Tunnel Quick Start"
        description="Set up your first tunnel in 2 minutes."
        badge="Quick Start"
      />

      <div className="mt-6 space-y-8">
        {/* Prerequisites */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Prerequisites</h2>
          <div className="rounded-lg border border-border/50 bg-card/50 p-5">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                A HookRelay account (free or paid)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                A local service running on any port (e.g., <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">localhost:3000</code>)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                macOS, Linux, or Windows
              </li>
            </ul>
          </div>
        </div>

        {/* Step 1: Install */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/10 text-sm font-bold text-amber-400">
              1
            </span>
            <h2 className="text-lg font-semibold">Install the CLI</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Download and install the HookRelay CLI. This works on macOS, Linux, and Windows.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm">
              <div className="text-muted-foreground">
                <span className="text-primary">$</span>{" "}
                <span className="text-foreground">curl -fsSL https://hookrelay.dev/install.sh | sh</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Alternatively, download binaries from the{" "}
            <a href="https://github.com" className="text-primary hover:underline">
              releases page
            </a>.
          </p>
        </div>

        {/* Step 2: Authenticate */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/10 text-sm font-bold text-amber-400">
              2
            </span>
            <h2 className="text-lg font-semibold">Authenticate</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Log in with your API key. You can create an API key in your{" "}
            <a href="/settings/keys" className="text-primary hover:underline">
              dashboard settings
            </a>.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm space-y-3">
              <div className="text-muted-foreground">
                <span className="text-primary">$</span>{" "}
                <span className="text-foreground">hookrelay login</span>
              </div>
              <div className="text-muted-foreground">
                Enter your API key: <span className="text-foreground">hr_live_••••••••••••••••</span>
              </div>
              <div className="text-primary">
                ✓ Authenticated successfully
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Your API key is stored in <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">~/.hookrelay/config.yaml</code>.
          </p>
        </div>

        {/* Step 3: Start a tunnel */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/10 text-sm font-bold text-amber-400">
              3
            </span>
            <h2 className="text-lg font-semibold">Start a tunnel</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Start a tunnel to your local service. Replace <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">3000</code> with your local port.
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm space-y-3">
              <div className="text-muted-foreground">
                <span className="text-primary">$</span>{" "}
                <span className="text-foreground">hookrelay tunnel 3000</span>
              </div>
              <div className="text-primary">
                ✓ Connected
              </div>
              <div className="text-muted-foreground">
                Forwarding{" "}
                <span className="text-foreground">https://tunnel.hookrelay.dev/t/abc123xyz</span>{" "}
                → localhost:3000
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Your tunnel is now live. Any HTTP request to the public URL will be proxied to your local service.
          </p>
        </div>

        {/* Step 4: Test it */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/10 text-sm font-bold text-amber-400">
              4
            </span>
            <h2 className="text-lg font-semibold">Test your tunnel</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Open a new terminal and test your tunnel with curl:
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm">
              <div className="text-muted-foreground">
                <span className="text-primary">$</span>{" "}
                <span className="text-foreground">curl https://tunnel.hookrelay.dev/t/abc123xyz</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            You should see the response from your local service.
          </p>
        </div>

        {/* Custom slugs */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Custom slugs (paid plans)</h2>
          <p className="text-sm text-muted-foreground mb-3">
            Paid plans can reserve custom slugs that persist across disconnects:
          </p>
          <div className="rounded-lg border border-border/50 bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm">
              <div className="text-muted-foreground">
                <span className="text-primary">$</span>{" "}
                <span className="text-foreground">hookrelay tunnel 3000 --slug my-app</span>
              </div>
              <div className="mt-2 text-primary">
                ✓ Connected
              </div>
              <div className="text-muted-foreground">
                Forwarding{" "}
                <span className="text-foreground">https://tunnel.hookrelay.dev/t/my-app</span>{" "}
                → localhost:3000
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Your custom slug <code className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono">my-app</code> is now reserved and will persist even when you disconnect.
          </p>
        </div>

        {/* Next steps */}
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-6">
          <h2 className="text-base font-semibold text-foreground mb-2">Next steps</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <div>
                <a href="/tunnels" className="text-primary hover:underline">
                  View your tunnels
                </a>{" "}
                in the dashboard to see connection status and history
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <div>
                <a href="/docs/tunnels/api" className="text-primary hover:underline">
                  Explore the API
                </a>{" "}
                to manage tunnels programmatically
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <div>
                <a href="/settings/billing" className="text-primary hover:underline">
                  Upgrade to a paid plan
                </a>{" "}
                to reserve custom slugs
              </div>
            </li>
          </ul>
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
            title: "Tunnel API Reference",
            href: "/docs/tunnels/api",
            description: "Complete API documentation for tunnels.",
          },
        ]}
      />
    </div>
  )
}
