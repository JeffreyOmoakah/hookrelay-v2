import Link from "next/link"
import {
  Radio,
  Webhook,
  RefreshCw,
  FlaskConical,
  Check,
  ArrowRight,
  Github,
} from "lucide-react"
import { Button } from "@/components/ui/button"

/* ─── Pricing data (shared with /pricing page) ─── */
const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["1 endpoint", "7-day history", "500 events/mo"],
  },
  {
    id: "builder",
    name: "Builder",
    price: "$19",
    period: "/mo",
    features: ["5 endpoints", "30-day history", "10k events/mo"],
    highlighted: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$79",
    period: "/mo",
    features: ["Unlimited endpoints", "90-day history", "100k events/mo"],
  },
]

export default function LandingPage() {
  return (
    <>
      {/* ═══ SECTION 1 — HERO ═══ */}
      <section className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden px-4 py-24">
        {/* Background grid pattern */}
        <div
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Radial glow */}
        <div className="absolute top-1/4 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />

        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Test webhooks without{" "}
            <span className="text-primary">losing your mind</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
            Capture every incoming webhook. Replay it. Mutate it. Save it as a
            test scenario. Run your entire suite from CI.
          </p>

          <div className="mt-8 flex items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button size="lg" className="gap-2">
                Start for free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="https://github.com" target="_blank">
              <Button variant="outline" size="lg" className="gap-2">
                View docs
              </Button>
            </Link>
          </div>
        </div>

        {/* Terminal demo */}
        <div className="mx-auto mt-16 w-full max-w-2xl">
          <div className="rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] shadow-2xl">
            {/* Title bar */}
            <div className="flex items-center gap-2 border-b border-[#1f1f1f] px-4 py-3">
              <div className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <div className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <div className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="ml-2 text-xs text-muted-foreground/50">
                Terminal
              </span>
            </div>
            {/* Terminal content */}
            <div className="p-5 font-mono text-sm leading-relaxed">
              <div className="text-muted-foreground">
                <span className="text-primary">$</span>{" "}
                <span className="terminal-typewriter">
                  curl -X POST https://hookrelay.dev/hooks/abc123xyz \
                </span>
              </div>
              <div className="text-muted-foreground">
                {"  "}-d
                {" '"}
                <span className="text-foreground">
                  {`{"type":"payment.failed","amount":5000}`}
                </span>
                {"'"}
              </div>
              <div className="mt-3 text-primary">
                ✓ Captured{" "}
                <span className="text-foreground">payment.failed</span>
                {"  "}
                <span className="text-muted-foreground">[142ms]</span>
                {"  "}
                <span className="text-muted-foreground">
                  POST /hooks/abc123xyz
                </span>
              </div>
              {/* Blinking cursor */}
              <span className="mt-1 inline-block h-4 w-2 animate-pulse bg-primary" />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 2 — FEATURE CARDS ═══ */}
      <section className="border-t border-border bg-[#0a0a0a] px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            First-class developer experience
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-muted-foreground">
            One command, you&apos;re online. Instantly capture, inspect, and
            replay webhooks.
          </p>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            <FeatureCard
              icon={<Webhook className="h-5 w-5 text-primary" />}
              title="Capture"
              description="Any webhook, any source. Get an instant capture URL."
              code="$ curl -X POST hookrelay.dev/hooks/abc123"
            />
            <FeatureCard
              icon={<RefreshCw className="h-5 w-5 text-primary" />}
              title="Replay"
              description="Original or mutated payload, to any target URL."
              code="$ curl hookrelay.dev/api/v1/events/{id}/replay"
            />
            <FeatureCard
              icon={<FlaskConical className="h-5 w-5 text-primary" />}
              title="Scenarios"
              description="Save edge cases as named tests. Run suites from CI."
              code="$ curl hookrelay.dev/api/v1/scenarios/{id}/run"
            />
          </div>
        </div>
      </section>

      {/* ═══ SECTION 3 — CI INTEGRATION STRIP ═══ */}
      <section className="border-t border-border bg-[#0f0f0f] px-4 py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="flex flex-col justify-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Built for CI
            </h2>
            <p className="mt-4 text-muted-foreground">
              Run your entire webhook test suite from any CI pipeline with a
              single API call. Get structured pass/fail results, status codes,
              and durations for every scenario.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Single API call to run all scenarios
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                API key auth for secure CI access
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Structured JSON results with pass/fail
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            {/* Request */}
            <div className="rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] p-5">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Request
              </p>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-muted-foreground">
{`curl -X POST hookrelay.dev/api/v1/endpoints/abc123/run-all \\
  -H "Authorization: Bearer hr_live_..." \\
  -d '{"target_url": "https://staging.myapp.com/webhooks"}'`}
              </pre>
            </div>
            {/* Response */}
            <div className="rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] p-5">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Response
              </p>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
<span className="text-muted-foreground">{"{"}</span>
{"\n  "}<span className="text-muted-foreground">&quot;total&quot;:</span> <span className="text-foreground">8</span>,
{"\n  "}<span className="text-muted-foreground">&quot;passed&quot;:</span> <span className="text-primary">7</span>,
{"\n  "}<span className="text-muted-foreground">&quot;failed&quot;:</span> <span className="text-red-400">1</span>
{"\n"}<span className="text-muted-foreground">{"}"}</span>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 4 — PRICING ═══ */}
      <section className="border-t border-border px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mx-auto mt-3 max-w-md text-center text-muted-foreground">
            Start free. Upgrade when you need more endpoints, longer retention,
            or higher volume.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-lg border p-6 ${
                  plan.highlighted
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card"
                }`}
              >
                {plan.highlighted && (
                  <p className="mb-3 text-xs font-medium uppercase tracking-wider text-primary">
                    Most popular
                  </p>
                )}
                <h3 className="text-xl font-semibold">{plan.name}</h3>
                <p className="mt-2">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">
                    {plan.period}
                  </span>
                </p>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Check className="h-4 w-4 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/auth/register" className="mt-6 block">
                  <Button
                    variant={plan.highlighted ? "default" : "outline"}
                    className="w-full"
                  >
                    Get started
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 5 — FOOTER ═══ */}
      <footer className="border-t border-border px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">HookRelay</span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/pricing" className="hover:text-foreground transition-colors">
              Pricing
            </Link>
            <Link
              href="https://github.com"
              target="_blank"
              className="hover:text-foreground transition-colors flex items-center gap-1"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </Link>
          </nav>
          <p className="text-xs text-muted-foreground">
            © 2025 HookRelay
          </p>
        </div>
      </footer>
    </>
  )
}

/* ─── Feature Card ─── */
function FeatureCard({
  icon,
  title,
  description,
  code,
}: {
  icon: React.ReactNode
  title: string
  description: string
  code: string
}) {
  return (
    <div className="rounded-lg border border-[#1f1f1f] bg-card p-6 transition-colors hover:border-primary/20">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4 rounded-md bg-[#0a0a0a] px-3 py-2">
        <code className="font-mono text-xs text-muted-foreground">{code}</code>
      </div>
    </div>
  )
}
