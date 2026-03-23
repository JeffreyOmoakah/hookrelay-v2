import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"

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

export default function PricingPage() {
  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground">
            Start free. Upgrade when you need more endpoints, longer retention,
            or higher event volume.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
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
  )
}
