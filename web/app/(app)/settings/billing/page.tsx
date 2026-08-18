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
  const [upgradeError, setUpgradeError] = useState<string | null>(null)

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
    setUpgradeError(null)
    try {
      const result = await billing.checkout(planId)
      if (result.url) {
        window.location.href = result.url
      }
    } catch (err) {
      setUpgradeError(err instanceof Error ? err.message : "Failed to create checkout session")
    } finally {
      setUpgrading(null)
    }
  }

  return (
    <div>
      <h1 className="display-sm text-[var(--ink)]">Billing</h1>
      <p className="mt-0.5 text-body-sm text-[var(--body)]">
        Manage your plan and usage.
      </p>

      <div className="mt-6 rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] shadow-level-2 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <h2 className="text-lg font-semibold text-[var(--ink)]">{currentPlan.name} Plan</h2>
          <span className="rounded bg-[var(--link-bg-soft)] px-2 py-0.5 text-xs font-medium text-[var(--link)] w-fit">
            Current
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <p className="text-xs text-[var(--mute)]">Endpoints</p>
            <p className="text-body-sm font-medium text-[var(--ink)]">
              {endpointCount} / {limitLabel}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--mute)]">Retention</p>
            <p className="text-body-sm font-medium text-[var(--ink)]">
              {currentPlan.id === "free"
                ? "7 days"
                : currentPlan.id === "builder"
                  ? "30 days"
                  : "90 days"}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--mute)]">Events</p>
            <p className="text-body-sm font-medium text-[var(--ink)]">
              {currentPlan.id === "free"
                ? "500/mo"
                : currentPlan.id === "builder"
                  ? "10k/mo"
                  : "100k/mo"}
            </p>
          </div>
        </div>
      </div>

      {upgradeError && (
        <div className="mt-4 rounded-md border border-[var(--error)]/20 bg-[var(--error-soft)] px-3 py-2.5 text-sm text-[var(--error)]">
          {upgradeError}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === user?.plan
          return (
            <div
              key={plan.id}
              className={cn(
                "rounded-lg border p-5",
                isCurrent
                  ? "border-transparent bg-[var(--ink)] text-white shadow-level-3"
                  : "border-[var(--hairline)] bg-[var(--canvas)] shadow-level-2"
              )}
            >
              <h3 className={cn(
                "text-lg font-semibold",
                isCurrent ? "text-white" : "text-[var(--ink)]"
              )}>{plan.name}</h3>
              <p className="mt-1">
                <span className={cn(
                  "text-3xl font-bold",
                  isCurrent ? "text-white" : "text-[var(--ink)]"
                )}>{plan.price}</span>
                <span className={cn(
                  "text-body-sm",
                  isCurrent ? "text-white/60" : "text-[var(--mute)]"
                )}>
                  {plan.period}
                </span>
              </p>
              <ul className="mt-4 space-y-2">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className={cn(
                      "flex items-center gap-2 text-body-sm",
                      isCurrent ? "text-white/80" : "text-[var(--body)]"
                    )}
                  >
                    <Check className={cn(
                      "h-4 w-4",
                      isCurrent ? "text-white" : "text-[var(--ink)]"
                    )} />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                {isCurrent ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full bg-white/10 text-white hover:bg-white/20"
                    disabled
                  >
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
