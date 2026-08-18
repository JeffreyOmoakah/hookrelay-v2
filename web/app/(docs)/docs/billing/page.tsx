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
        <h2 className="display-sm text-[var(--ink)]">Plans</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {/* Free */}
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <h3 className="text-base font-semibold text-[var(--ink)]">Free</h3>
            <p className="mt-2">
              <span className="display-lg text-[var(--ink)]">$0</span>
              <span className="text-sm text-[var(--body)]"> /forever</span>
            </p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                1 endpoint
              </li>
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                7-day history
              </li>
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                500 events/month
              </li>
            </ul>
          </div>

          {/* Builder */}
          <div className="relative rounded-lg border border-[var(--link)]/30 bg-[var(--canvas-soft)] p-5">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="rounded-full bg-[var(--ink)] px-3 py-1 text-[10px] font-semibold text-[var(--canvas)]">
                Most popular
              </span>
            </div>
            <h3 className="text-base font-semibold text-[var(--ink)]">Builder</h3>
            <p className="mt-2">
              <span className="display-lg text-[var(--ink)]">$19</span>
              <span className="text-sm text-[var(--body)]"> /month</span>
            </p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                5 endpoints
              </li>
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                30-day history
              </li>
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                10k events/month
              </li>
            </ul>
          </div>

          {/* Team */}
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <h3 className="text-base font-semibold text-[var(--ink)]">Team</h3>
            <p className="mt-2">
              <span className="display-lg text-[var(--ink)]">$79</span>
              <span className="text-sm text-[var(--body)]"> /month</span>
            </p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                Unlimited endpoints
              </li>
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                90-day history
              </li>
              <li className="flex items-center gap-2 text-sm text-[var(--body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                100k events/month
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Upgrading</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          You can upgrade your plan at any time from the <strong className="text-[var(--ink)]">Settings → Billing</strong> page.
          Upgrades are prorated — you&apos;ll only pay for the remaining days in your billing cycle.
        </p>
        <ol className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li>1. Go to <strong className="text-[var(--ink)]">Settings → Billing</strong></li>
          <li>2. Click <strong className="text-[var(--ink)]">&quot;Upgrade&quot;</strong> on the plan you want</li>
          <li>3. Complete the Stripe Checkout flow</li>
          <li>4. Your plan is updated immediately</li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Downgrading</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          You can downgrade your plan at any time. The downgrade takes effect at the end of your current billing cycle.
        </p>
        <Callout type="warning" title="Data retention">
          When you downgrade, events older than your new plan&apos;s retention period will be deleted.
          For example, downgrading from Team (90 days) to Free (7 days) will delete events older than 7 days.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Canceling</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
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
