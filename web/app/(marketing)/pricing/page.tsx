import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "For trying things out.",
    features: [
      "1 endpoint",
      "7-day event history",
      "500 events per month",
      "Ephemeral tunnel slugs",
    ],
  },
  {
    id: "builder",
    name: "Builder",
    price: "$19",
    period: "/mo",
    description: "For individual developers.",
    features: [
      "5 endpoints",
      "30-day event history",
      "10,000 events per month",
      "Reserved tunnel slugs",
      "CI/CD API key access",
    ],
    highlighted: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$79",
    period: "/mo",
    description: "For growing teams.",
    features: [
      "Unlimited endpoints",
      "90-day event history",
      "100,000 events per month",
      "Reserved tunnel slugs",
      "Priority support",
    ],
  },
]

export default function PricingPage() {
  return (
    <section className="bg-[var(--canvas-soft)] px-6 py-24">
      <div className="mx-auto max-w-page">
        <div className="text-center">
          <p className="caption-mono uppercase tracking-wider text-[var(--mute)]">
            Pricing
          </p>
          <h1 className="mt-3 display-xl text-[var(--ink)]">
            Simple, transparent pricing.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-body-lg text-[var(--body)]">
            Start free. Upgrade when you need more endpoints, longer retention,
            or higher event volume.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-lg p-8 ${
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

              <h3 className="display-md">{plan.name}</h3>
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
          ))}
        </div>
      </div>
    </section>
  )
}
