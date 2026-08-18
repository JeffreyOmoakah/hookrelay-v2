import { PageHeader, RelatedLinks } from "@/components/docs"
import { API_URL } from "@/lib/config"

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
          <h2 className="display-sm text-[var(--ink)] mb-3">Prerequisites</h2>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <ul className="space-y-2 text-sm text-[var(--body)]">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--warning-deep)] shrink-0" />
                A HookRelay account (free or paid)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--warning-deep)] shrink-0" />
                A local service running on any port (e.g., <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">localhost:3000</code>)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--warning-deep)] shrink-0" />
                macOS, Linux, or Windows
              </li>
            </ul>
          </div>
        </div>

        {/* Step 1: Install */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--warning-soft)] text-sm font-bold text-[var(--warning-deep)]">
              1
            </span>
            <h2 className="display-sm text-[var(--ink)]">Install the CLI</h2>
          </div>
          <p className="text-sm text-[var(--body)] mb-3">
            Download and install the HookRelay CLI. This works on macOS, Linux, and Windows.
          </p>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--ink)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--canvas-soft)] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-[var(--body)]/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm">
              <div className="text-[var(--body)]">
                <span className="text-[var(--link)]">$</span>{" "}
                <span className="text-[var(--ink)]">curl -fsSL https://hookrelay.dev/install.sh | sh</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--body)]">
            Alternatively, download binaries from the{" "}
            <a href="https://github.com" className="text-[var(--link)] hover:underline">
              releases page
            </a>.
          </p>
        </div>

        {/* Step 2: Authenticate */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--warning-soft)] text-sm font-bold text-[var(--warning-deep)]">
              2
            </span>
            <h2 className="display-sm text-[var(--ink)]">Authenticate</h2>
          </div>
          <p className="text-sm text-[var(--body)] mb-3">
            Log in with your API key. You can create an API key in your{" "}
            <a href="/settings/keys" className="text-[var(--link)] hover:underline">
              dashboard settings
            </a>.
          </p>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--ink)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--canvas-soft)] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-[var(--body)]/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm space-y-3">
              <div className="text-[var(--body)]">
                <span className="text-[var(--link)]">$</span>{" "}
                <span className="text-[var(--ink)]">hookrelay login</span>
              </div>
              <div className="text-[var(--body)]">
                Enter your API key: <span className="text-[var(--ink)]">hr_live_••••••••••••••••</span>
              </div>
              <div className="text-[var(--link)]">
                ✓ Authenticated successfully
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--body)]">
            Your API key is stored in <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">~/.hookrelay/config.yaml</code>.
          </p>
        </div>

        {/* Step 3: Start a tunnel */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--warning-soft)] text-sm font-bold text-[var(--warning-deep)]">
              3
            </span>
            <h2 className="display-sm text-[var(--ink)]">Start a tunnel</h2>
          </div>
          <p className="text-sm text-[var(--body)] mb-3">
            Start a tunnel to your local service. Replace <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">3000</code> with your local port.
          </p>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--ink)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--canvas-soft)] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-[var(--body)]/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm space-y-3">
              <div className="text-[var(--body)]">
                <span className="text-[var(--link)]">$</span>{" "}
                <span className="text-[var(--ink)]">hookrelay tunnel 3000</span>
              </div>
              <div className="text-[var(--link)]">
                ✓ Connected
              </div>
              <div className="text-[var(--body)]">
                Forwarding{" "}
                <span className="text-[var(--ink)]">{API_URL}/t/abc123xyz</span>{" "}
                → localhost:3000
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--body)]">
            Your tunnel is now live. Any HTTP request to the public URL will be proxied to your local service.
          </p>
        </div>

        {/* Step 4: Test it */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--warning-soft)] text-sm font-bold text-[var(--warning-deep)]">
              4
            </span>
            <h2 className="display-sm text-[var(--ink)]">Test your tunnel</h2>
          </div>
          <p className="text-sm text-[var(--body)] mb-3">
            Open a new terminal and test your tunnel with curl:
          </p>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--ink)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--canvas-soft)] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-[var(--body)]/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm">
              <div className="text-[var(--body)]">
                <span className="text-[var(--link)]">$</span>{" "}
                <span className="text-[var(--ink)]">curl {API_URL}/t/abc123xyz</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--body)]">
            You should see the response from your local service.
          </p>
        </div>

        {/* Custom slugs */}
        <div>
          <h2 className="display-sm text-[var(--ink)] mb-3">Custom slugs (paid plans)</h2>
          <p className="text-sm text-[var(--body)] mb-3">
            Paid plans can reserve custom slugs that persist across disconnects:
          </p>
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--ink)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--canvas-soft)] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] font-mono text-[var(--body)]/30 tracking-widest uppercase">
                Terminal
              </span>
            </div>
            <div className="p-5 font-mono text-sm">
              <div className="text-[var(--body)]">
                <span className="text-[var(--link)]">$</span>{" "}
                <span className="text-[var(--ink)]">hookrelay tunnel 3000 --slug my-app</span>
              </div>
              <div className="mt-2 text-[var(--link)]">
                ✓ Connected
              </div>
              <div className="text-[var(--body)]">
                Forwarding{" "}
                <span className="text-[var(--ink)]">{API_URL}/t/my-app</span>{" "}
                → localhost:3000
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--body)]">
            Your custom slug <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">my-app</code> is now reserved and will persist even when you disconnect.
          </p>
        </div>

        {/* Next steps */}
        <div className="rounded-lg border border-[var(--warning)]/20 bg-[var(--warning-soft)] p-6">
          <h2 className="text-base font-semibold text-[var(--ink)] mb-2">Next steps</h2>
          <ul className="space-y-2 text-sm text-[var(--body)]">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--warning-deep)] shrink-0" />
              <div>
                <a href="/tunnels" className="text-[var(--link)] hover:underline">
                  View your tunnels
                </a>{" "}
                in the dashboard to see connection status and history
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--warning-deep)] shrink-0" />
              <div>
                <a href="/docs/tunnels/api" className="text-[var(--link)] hover:underline">
                  Explore the API
                </a>{" "}
                to manage tunnels programmatically
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--warning-deep)] shrink-0" />
              <div>
                <a href="/settings/billing" className="text-[var(--link)] hover:underline">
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
