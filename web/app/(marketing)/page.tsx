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
    description: "For trying things out.",
    features: ["1 endpoint", "7-day history", "500 events/mo"],
  },
  {
    id: "builder",
    name: "Builder",
    price: "$19",
    period: "/mo",
    description: "For individual developers.",
    features: ["5 endpoints", "30-day history", "10k events/mo"],
    highlighted: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$79",
    period: "/mo",
    description: "For growing teams.",
    features: ["Unlimited endpoints", "90-day history", "100k events/mo"],
  },
]

export default function LandingPage() {
  return (
    <>
      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden bg-[var(--canvas)] px-6 pt-24 pb-32 sm:pt-32 sm:pb-40">
        <div className="mesh-gradient-strong absolute inset-0 opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--canvas)]" />

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center rounded-full border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-1 caption-mono text-[var(--body)]">
              Webhook development & QA
            </span>
          </div>

          <h1
            className="animate-fade-in-up mt-8 display-xl text-[var(--ink)] sm:text-[64px] sm:leading-[64px] sm:tracking-[-3.2px]"
            style={{ animationDelay: "100ms" }}
          >
            Test webhooks without losing your mind.
          </h1>

          <p
            className="animate-fade-in-up mx-auto mt-6 max-w-xl text-body-lg text-[var(--body)]"
            style={{ animationDelay: "200ms" }}
          >
            Capture every incoming webhook. Replay it. Mutate it. Save it as a
            test scenario. Run your entire suite from CI.
          </p>

          <div
            className="animate-fade-in-up mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={{ animationDelay: "300ms" }}
          >
            <Link href="/auth/register">
              <Button size="pill-lg" className="gap-2">
                Start for free
                <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link href="/docs">
              <Button variant="secondary" size="pill-lg">
                View docs
              </Button>
            </Link>
          </div>
        </div>

        <div
          className="relative mx-auto mt-16 w-full max-w-2xl animate-fade-in-up"
          style={{ animationDelay: "500ms" }}
        >
          <TypewriterTerminal />
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="bg-[var(--canvas-soft)] px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-page">
          <ScrollReveal>
            <div className="text-center">
              <p className="caption-mono uppercase tracking-wider text-[var(--mute)]">
                Features
              </p>
              <h2 className="mt-3 display-lg text-[var(--ink)]">
                First-class developer experience.
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-body-lg text-[var(--body)]">
                One command, you&apos;re online. Instantly capture, inspect, and
                replay webhooks.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <ScrollReveal delay={0}>
              <FeatureCard
                icon={<Webhook className="size-5" />}
                title="Capture."
                description="Any webhook, any source. Get an instant capture URL the moment you need it."
                code="$ curl -X POST hookrelay.dev/hooks/abc123"
                iconBg="bg-[var(--link-bg-soft)]"
                iconColor="text-[var(--link)]"
              />
            </ScrollReveal>
            <ScrollReveal delay={120}>
              <FeatureCard
                icon={<RefreshCw className="size-5" />}
                title="Replay."
                description="Original or mutated payload, forwarded to any target URL you choose."
                code="$ curl hookrelay.dev/api/v1/events/{id}/replay"
                iconBg="bg-[var(--cyan-soft)]"
                iconColor="text-[var(--cyan-deep)]"
              />
            </ScrollReveal>
            <ScrollReveal delay={240}>
              <FeatureCard
                icon={<FlaskConical className="size-5" />}
                title="Scenarios."
                description="Save edge cases as named tests. Run entire suites from CI in one call."
                code="$ curl hookrelay.dev/api/v1/scenarios/{id}/run"
                iconBg="bg-[var(--violet-soft)]"
                iconColor="text-[var(--violet)]"
              />
            </ScrollReveal>
            <ScrollReveal delay={360}>
              <FeatureCard
                icon={<Network className="size-5" />}
                title="Tunnel."
                description="Expose local services to the internet. Get an instant public URL for any port."
                code="$ hookrelay tunnel 3000"
                iconBg="bg-[var(--warning-soft)]"
                iconColor="text-[var(--warning-deep)]"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ═══ CI INTEGRATION ═══ */}
      <section className="bg-[var(--ink)] px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-page">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-20">
            <ScrollReveal>
              <div className="flex flex-col justify-center">
                <p className="caption-mono uppercase tracking-wider text-white/40">
                  CI/CD
                </p>
                <h2 className="mt-3 display-lg text-white">
                  Built for CI.
                </h2>
                <p className="mt-5 text-body-lg leading-relaxed text-white/60">
                  Run your entire webhook test suite from any CI pipeline with a
                  single API call. Get structured pass/fail results, status codes,
                  and durations for every scenario.
                </p>
                <ul className="mt-8 space-y-4">
                  {[
                    "Single API call to run all scenarios.",
                    "API key auth for secure CI access.",
                    "Structured JSON results with pass/fail.",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-body-sm text-white/60">
                      <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                        <Check className="size-3 text-[var(--cyan)]" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <div className="flex flex-col gap-4">
                <div className="overflow-hidden rounded-md bg-[#1a1a1a] ring-1 ring-white/10">
                  <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="size-2.5 rounded-full bg-[#ff5f57]" />
                      <div className="size-2.5 rounded-full bg-[#febc2e]" />
                      <div className="size-2.5 rounded-full bg-[#28c840]" />
                    </div>
                    <span className="caption-mono ml-2 uppercase tracking-widest text-white/30">
                      Request
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-5 code-text leading-relaxed text-white/60">
{`curl -X POST hookrelay.dev/api/v1/endpoints/abc123/run-all \\
  -H "Authorization: Bearer hr_live_..." \\
  -d '{"target_url": "https://staging.myapp.com/webhooks"}'`}
                  </pre>
                </div>

                <div className="overflow-hidden rounded-md bg-[#1a1a1a] ring-1 ring-white/10">
                  <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="size-2.5 rounded-full bg-[#ff5f57]" />
                      <div className="size-2.5 rounded-full bg-[#febc2e]" />
                      <div className="size-2.5 rounded-full bg-[#28c840]" />
                    </div>
                    <span className="caption-mono ml-2 uppercase tracking-widest text-white/30">
                      Response
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-5 code-text leading-relaxed">
<span className="text-white/40">{"{"}</span>
{`\n  `}<span className="text-white/40">&quot;total&quot;:</span> <span className="text-white">8</span>,
{`\n  `}<span className="text-white/40">&quot;passed&quot;:</span> <span className="text-[var(--cyan)] font-semibold">7</span>,
{`\n  `}<span className="text-white/40">&quot;failed&quot;:</span> <span className="text-[#ff5f57] font-semibold">1</span>
{`\n`}<span className="text-white/40">{"}"}</span>
                  </pre>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section className="bg-[var(--canvas-soft)] px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-page">
          <ScrollReveal>
            <div className="text-center">
              <p className="caption-mono uppercase tracking-wider text-[var(--mute)]">
                Pricing
              </p>
              <h2 className="mt-3 display-lg text-[var(--ink)]">
                Simple, transparent pricing.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-body-lg text-[var(--body)]">
                Start free. Upgrade when you need more endpoints, longer
                retention, or higher volume.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {PLANS.map((plan, i) => (
              <ScrollReveal key={plan.id} delay={i * 100}>
                <div
                  className={`relative flex h-full flex-col rounded-lg p-8 ${
                    plan.highlighted
                      ? "bg-[var(--ink)] text-white shadow-level-4"
                      : "bg-[var(--canvas)] shadow-level-3"
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="rounded-full bg-white px-3 py-1 text-caption font-medium text-[var(--ink)]">
                        Most popular
                      </span>
                    </div>
                  )}

                  <h3 className="display-sm">{plan.name}</h3>
                  <p className={`mt-1 text-body-sm ${plan.highlighted ? "text-white/60" : "text-[var(--body)]"}`}>
                    {plan.description}
                  </p>
                  <p className="mt-6">
                    <span className="display-xl">{plan.price}</span>
                    <span className={`text-body-sm ${plan.highlighted ? "text-white/60" : "text-[var(--mute)]"}`}>
                      {plan.period}
                    </span>
                  </p>

                  <ul className="mt-8 flex-1 space-y-3">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className={`flex items-center gap-2.5 text-body-sm ${plan.highlighted ? "text-white/70" : "text-[var(--body)]"}`}
                      >
                        <Check className={`size-4 shrink-0 ${plan.highlighted ? "text-white" : "text-[var(--ink)]"}`} />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Link href="/auth/register" className="mt-8 block">
                    <Button
                      variant={plan.highlighted ? "secondary" : "default"}
                      size="pill"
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
      <footer className="border-t border-[var(--hairline)] bg-[var(--canvas)] px-6 py-16">
        <div className="mx-auto flex max-w-page flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Radio className="size-4 text-[var(--ink)]" />
            <span className="text-body-sm-strong tracking-tight">
              HookRelay
            </span>
          </div>
          <nav className="flex items-center gap-6 text-body-sm text-[var(--body)]">
            <Link href="/pricing" className="transition-colors hover:text-[var(--ink)]">
              Pricing
            </Link>
            <Link href="/docs" className="transition-colors hover:text-[var(--ink)]">
              Docs
            </Link>
            <Link
              href="https://github.com"
              target="_blank"
              className="flex items-center gap-1.5 transition-colors hover:text-[var(--ink)]"
            >
              <Github className="size-3.5" />
              GitHub
            </Link>
          </nav>
          <p className="caption text-[var(--mute)]">© {new Date().getFullYear()} HookRelay</p>
        </div>
      </footer>
    </>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  code,
  iconBg,
  iconColor,
}: {
  icon: React.ReactNode
  title: string
  description: string
  code: string
  iconBg: string
  iconColor: string
}) {
  return (
    <div className="group h-full rounded-md bg-[var(--canvas)] p-6 shadow-level-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-level-3">
      <div className={`flex size-10 items-center justify-center rounded-md ${iconBg} ${iconColor}`}>
        {icon}
      </div>
      <h3 className="mt-4 display-sm">{title}</h3>
      <p className="mt-1.5 text-body-sm leading-relaxed text-[var(--body)]">
        {description}
      </p>
      <div className="mt-5 overflow-hidden rounded-sm bg-[var(--ink)] px-3 py-2.5">
        <code className="code-text text-white/60">{code}</code>
      </div>
    </div>
  )
}
