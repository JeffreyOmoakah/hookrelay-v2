import Link from "next/link"
import {
  Radio,
  Webhook,
  RefreshCw,
  FlaskConical,
  Check,
  ArrowRight,
  Github,
  Network,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { TypewriterTerminal } from "@/components/typewriter-terminal"
import { ScrollReveal } from "@/components/scroll-reveal"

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
      {/* ═══ HERO ═══ */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-24">
        {/* Noise overlay */}
        <div className="absolute inset-0 bg-noise opacity-[0.025] pointer-events-none" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.06) 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* Radial glow */}
        <div className="absolute top-[45%] left-1/2 -z-10 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.04] blur-[140px]" />

        {/* Content */}
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="animate-fade-in-up">
            <p className="mb-6 text-xs font-mono font-medium uppercase tracking-[0.2em] text-primary/70">
              {"// Webhook development & QA"}
            </p>
          </div>

          <h1
            className="animate-fade-in-up text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "100ms" }}
          >
            Test webhooks without{" "}
            <span className="text-gradient">losing your mind</span>
          </h1>

          <p
            className="animate-fade-in-up mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
            style={{ animationDelay: "200ms" }}
          >
            Capture every incoming webhook. Replay it. Mutate it. Save it as a
            test scenario. Run your entire suite from CI.
          </p>

          <div
            className="animate-fade-in-up mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
            style={{ animationDelay: "300ms" }}
          >
            <Link href="/auth/register" className="w-full sm:w-auto">
              <Button size="lg" className="gap-2 h-11 px-7 w-full sm:w-auto">
                Start for free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/docs" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="h-11 px-7 w-full sm:w-auto">
                View docs
              </Button>
            </Link>
          </div>
        </div>

        {/* Terminal */}
        <div
          className="relative z-10 mx-auto mt-16 w-full max-w-2xl animate-fade-in-up"
          style={{ animationDelay: "500ms" }}
        >
          <TypewriterTerminal />
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none" />
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="relative border-t border-border bg-[#0a0a0a] px-4 py-16 sm:py-24 lg:py-32">
        <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

        <div className="relative mx-auto max-w-6xl">
          <ScrollReveal>
            <div className="text-center">
              <p className="text-xs font-mono font-medium uppercase tracking-[0.2em] text-primary/60">
                {"// Features"}
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                First-class developer experience
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
                One command, you&apos;re online. Instantly capture, inspect, and
                replay webhooks.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <ScrollReveal delay={0}>
              <FeatureCard
                number="01"
                icon={<Webhook className="h-5 w-5" />}
                title="Capture"
                description="Any webhook, any source. Get an instant capture URL the moment you need it."
                code="$ curl -X POST hookrelay.dev/hooks/abc123"
                accent="green"
              />
            </ScrollReveal>
            <ScrollReveal delay={120}>
              <FeatureCard
                number="02"
                icon={<RefreshCw className="h-5 w-5" />}
                title="Replay"
                description="Original or mutated payload, forwarded to any target URL you choose."
                code="$ curl hookrelay.dev/api/v1/events/{id}/replay"
                accent="cyan"
              />
            </ScrollReveal>
            <ScrollReveal delay={240}>
              <FeatureCard
                number="03"
                icon={<FlaskConical className="h-5 w-5" />}
                title="Scenarios"
                description="Save edge cases as named tests. Run entire suites from CI in one call."
                code="$ curl hookrelay.dev/api/v1/scenarios/{id}/run"
                accent="violet"
              />
            </ScrollReveal>
            <ScrollReveal delay={360}>
              <FeatureCard
                number="04"
                icon={<Network className="h-5 w-5" />}
                title="Tunnel"
                description="Expose local services to the internet. Get an instant public URL for any port."
                code="$ hookrelay tunnel 3000"
                accent="orange"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ═══ CI INTEGRATION ═══ */}
      <section className="relative border-t border-border bg-[#080808] px-4 py-16 sm:py-24 lg:py-32">
        <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

        <div className="relative mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-20">
            <ScrollReveal>
              <div className="flex flex-col justify-center">
                <p className="text-xs font-mono font-medium uppercase tracking-[0.2em] text-primary/60">
                  {"// CI/CD"}
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  Built for CI
                </h2>
                <p className="mt-5 text-muted-foreground leading-relaxed">
                  Run your entire webhook test suite from any CI pipeline with a
                  single API call. Get structured pass/fail results, status codes,
                  and durations for every scenario.
                </p>
                <ul className="mt-8 space-y-4">
                  {[
                    "Single API call to run all scenarios",
                    "API key auth for secure CI access",
                    "Structured JSON results with pass/fail",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <div className="flex flex-col gap-4">
                {/* Request terminal */}
                <div className="rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] overflow-hidden">
                  <div className="flex items-center gap-2 border-b border-[#1f1f1f] px-4 py-2.5 bg-[#0c0c0c]">
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                      <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                      <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    </div>
                    <span className="ml-2 text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
                      Request
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-muted-foreground">
{`curl -X POST hookrelay.dev/api/v1/endpoints/abc123/run-all \\
  -H "Authorization: Bearer hr_live_..." \\
  -d '{"target_url": "https://staging.myapp.com/webhooks"}'`}
                  </pre>
                </div>

                {/* Response terminal */}
                <div className="rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] overflow-hidden">
                  <div className="flex items-center gap-2 border-b border-[#1f1f1f] px-4 py-2.5 bg-[#0c0c0c]">
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                      <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                      <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    </div>
                    <span className="ml-2 text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
                      Response
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed">
<span className="text-muted-foreground">{"{"}</span>
{`\n  `}<span className="text-muted-foreground">&quot;total&quot;:</span> <span className="text-foreground">8</span>,
{`\n  `}<span className="text-muted-foreground">&quot;passed&quot;:</span> <span className="text-primary font-semibold">7</span>,
{`\n  `}<span className="text-muted-foreground">&quot;failed&quot;:</span> <span className="text-red-400 font-semibold">1</span>
{`\n`}<span className="text-muted-foreground">{"}"}</span>
                  </pre>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section className="relative border-t border-border px-4 py-16 sm:py-24 lg:py-32">
        <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

        <div className="relative mx-auto max-w-6xl">
          <ScrollReveal>
            <div className="text-center">
              <p className="text-xs font-mono font-medium uppercase tracking-[0.2em] text-primary/60">
                {"// Pricing"}
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Simple, transparent pricing
              </h2>
              <p className="mx-auto mt-3 max-w-md text-muted-foreground">
                Start free. Upgrade when you need more endpoints, longer
                retention, or higher volume.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {PLANS.map((plan, i) => (
              <ScrollReveal key={plan.id} delay={i * 100}>
                <div
                  className={`relative h-full rounded-lg border p-6 transition-all duration-300 ${
                    plan.highlighted
                      ? "border-primary/30 bg-primary/[0.02] glow-green"
                      : "border-border bg-card hover:border-[#2a2a2a]"
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground shadow-[0_0_12px_rgba(34,197,94,0.3)]">
                        Most popular
                      </span>
                    </div>
                  )}

                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p className="mt-3">
                    <span className="text-4xl font-bold tracking-tight">
                      {plan.price}
                    </span>
                    <span className="text-sm text-muted-foreground ml-1">
                      {plan.period}
                    </span>
                  </p>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2.5 text-sm text-muted-foreground"
                      >
                        <Check className="h-4 w-4 shrink-0 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Link href="/auth/register" className="mt-8 block">
                    <Button
                      variant={plan.highlighted ? "default" : "outline"}
                      className="w-full"
                    >
                      Get started
                    </Button>
                  </Link>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative border-t border-border px-4 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold tracking-tight">
              HookRelay
            </span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link
              href="/pricing"
              className="transition-colors hover:text-foreground"
            >
              Pricing
            </Link>
            <Link
              href="https://github.com"
              target="_blank"
              className="flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </Link>
            <Link
              href="/auth/login"
              className="transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
          </nav>
          <p className="text-xs text-muted-foreground">© 2025 HookRelay</p>
        </div>
      </footer>
    </>
  )
}

/* ─── Feature Card ─── */
function FeatureCard({
  number,
  icon,
  title,
  description,
  code,
  accent,
}: {
  number: string
  icon: React.ReactNode
  title: string
  description: string
  code: string
  accent: "green" | "cyan" | "violet" | "orange"
}) {
  const accentStyles = {
    green: {
      icon: "bg-green-500/10 text-green-400",
      hover: "hover:border-green-500/20",
    },
    cyan: {
      icon: "bg-cyan-500/10 text-cyan-400",
      hover: "hover:border-cyan-500/20",
    },
    violet: {
      icon: "bg-violet-500/10 text-violet-400",
      hover: "hover:border-violet-500/20",
    },
    orange: {
      icon: "bg-orange-500/10 text-orange-400",
      hover: "hover:border-orange-500/20",
    },
  }

  const s = accentStyles[accent]

  return (
    <div
      className={`group relative h-full rounded-lg border border-[#1f1f1f] bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 ${s.hover}`}
    >
      <span className="absolute top-4 right-5 font-mono text-[2.5rem] font-bold leading-none text-white/[0.025] select-none">
        {number}
      </span>

      <div
        className={`flex h-10 w-10 items-center justify-center rounded-md ${s.icon}`}
      >
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-5 rounded-md border border-[#1a1a1a] bg-[#0a0a0a] px-3 py-2.5">
        <code className="font-mono text-xs text-muted-foreground">{code}</code>
      </div>
    </div>
  )
}
