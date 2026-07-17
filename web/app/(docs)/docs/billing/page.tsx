import { PageHeader, Callout, RelatedLinks } from "@/components/docs"

export default function BillingPage() {
  return (
    <div>
      <PageHeader
        title="Plans & Pricing"
        description="HookRelay offers simple, transparent pricing. Start free and upgrade when you need more."
        badge="Billing"
      />

      <div className="mt-6">
        <h2 className="text-lg font-semibold">Plans</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {/* Free */}
          <div className="rounded-lg border border-border/50 bg-card/50 p-5">
            <h3 className="text-base font-semibold text-foreground">Free</h3>
            <p className="mt-2">
              <span className="text-3xl font-bold">$0</span>
              <span className="text-sm text-muted-foreground"> /forever</span>
            </p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                1 endpoint
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                7-day history
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                500 events/month
              </li>
            </ul>
          </div>

          {/* Builder */}
          <div className="relative rounded-lg border border-primary/30 bg-primary/5 p-5">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-semibold text-primary-foreground">
                Most popular
              </span>
            </div>
            <h3 className="text-base font-semibold text-foreground">Builder</h3>
            <p className="mt-2">
              <span className="text-3xl font-bold">$19</span>
              <span className="text-sm text-muted-foreground"> /month</span>
            </p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                5 endpoints
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                30-day history
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                10k events/month
              </li>
            </ul>
          </div>

          {/* Team */}
          <div className="rounded-lg border border-border/50 bg-card/50 p-5">
            <h3 className="text-base font-semibold text-foreground">Team</h3>
            <p className="mt-2">
              <span className="text-3xl font-bold">$79</span>
              <span className="text-sm text-muted-foreground"> /month</span>
            </p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Unlimited endpoints
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                90-day history
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                100k events/month
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Upgrading</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          You can upgrade your plan at any time from the <strong className="text-foreground">Settings → Billing</strong> page.
          Upgrades are prorated — you&apos;ll only pay for the remaining days in your billing cycle.
        </p>
        <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li>1. Go to <strong className="text-foreground">Settings → Billing</strong></li>
          <li>2. Click <strong className="text-foreground">&quot;Upgrade&quot;</strong> on the plan you want</li>
          <li>3. Complete the Stripe Checkout flow</li>
          <li>4. Your plan is updated immediately</li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Downgrading</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          You can downgrade your plan at any time. The downgrade takes effect at the end of your current billing cycle.
        </p>
        <Callout type="warning" title="Data retention">
          When you downgrade, events older than your new plan&apos;s retention period will be deleted.
          For example, downgrading from Team (90 days) to Free (7 days) will delete events older than 7 days.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Canceling</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          You can cancel your subscription at any time. Your plan will remain active until the end of your current billing cycle,
          then you&apos;ll be moved to the Free plan.
        </p>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Limits & Retention",
            href: "/docs/billing/limits",
            description: "Understand plan limits in detail.",
          },
          {
            title: "Endpoints",
            href: "/docs/core-concepts/endpoints",
            description: "Learn about endpoint limits.",
          },
        ]}
      />
    </div>
  )
}
