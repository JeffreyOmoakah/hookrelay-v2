"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { endpoints as endpointsApi, billing } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["1 endpoint", "7-day history", "500 events/mo"],
    limit: 1,
  },
  {
    id: "builder",
    name: "Builder",
    price: "$19",
    period: "/mo",
    features: ["5 endpoints", "30-day history", "10k events/mo"],
    limit: 5,
  },
  {
    id: "team",
    name: "Team",
    price: "$79",
    period: "/mo",
    features: ["Unlimited endpoints", "90-day history", "100k events/mo"],
    limit: -1,
  },
]

export default function BillingPage() {
  const { user } = useAuth()
  const [endpointCount, setEndpointCount] = useState(0)
  const [upgrading, setUpgrading] = useState<string | null>(null)

  useEffect(() => {
    endpointsApi
      .list()
      .then((data) => setEndpointCount((data ?? []).length))
      .catch(() => {})
  }, [])

  const currentPlan = PLANS.find((p) => p.id === user?.plan) ?? PLANS[0]
  const limitLabel =
    currentPlan.limit === -1 ? "∞" : String(currentPlan.limit)

  async function onUpgrade(planId: string) {
    setUpgrading(planId)
    try {
      const result = await billing.checkout(planId)
      if (result.url) {
        window.location.href = result.url
      }
    } catch {
      // backend not built yet — fail gracefully
    } finally {
      setUpgrading(null)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Manage your plan and usage.
      </p>

      {/* Current plan card */}
      <div className="mt-6 rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <h2 className="text-lg font-semibold">{currentPlan.name} Plan</h2>
          <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary w-fit">
            Current
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Endpoints</p>
            <p className="text-sm font-medium">
              {endpointCount} / {limitLabel}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Retention</p>
            <p className="text-sm font-medium">
              {currentPlan.id === "free"
                ? "7 days"
                : currentPlan.id === "builder"
                  ? "30 days"
                  : "90 days"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Events</p>
            <p className="text-sm font-medium">
              {currentPlan.id === "free"
                ? "500/mo"
                : currentPlan.id === "builder"
                  ? "10k/mo"
                  : "100k/mo"}
            </p>
          </div>
        </div>
      </div>

      {/* Pricing cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === user?.plan
          return (
            <div
              key={plan.id}
              className={cn(
                "rounded-lg border p-5",
                isCurrent
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              )}
            >
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="mt-1">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-sm text-muted-foreground">
                  {plan.period}
                </span>
              </p>
              <ul className="mt-4 space-y-2">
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
              <div className="mt-5">
                {isCurrent ? (
                  <Button variant="ghost" size="sm" className="w-full" disabled>
                    Current plan
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="w-full"
                    disabled={upgrading !== null}
                    onClick={() => onUpgrade(plan.id)}
                  >
                    {upgrading === plan.id ? "Redirecting..." : "Upgrade"}
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
