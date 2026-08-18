import { PageHeader, Callout, RelatedLinks } from "@/components/docs"

export default function LimitsPage() {
  return (
    <div>
      <PageHeader
        title="Limits & Retention"
        description="Understand the limits and retention periods for each plan."
        badge="Billing"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">Plan limits</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--body)]">Feature</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-[var(--body)]">Free</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-[var(--body)]">Builder</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-[var(--body)]">Team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-3 text-xs text-[var(--ink)] font-medium">Endpoints</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">1</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">5</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">Unlimited</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs text-[var(--ink)] font-medium">Event retention</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">7 days</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">30 days</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">90 days</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs text-[var(--ink)] font-medium">Events per month</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">500</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">10,000</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">100,000</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs text-[var(--ink)] font-medium">Replay timeout</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">10s</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">10s</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">10s</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs text-[var(--ink)] font-medium">Max body size</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">1MB</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">1MB</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">1MB</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs text-[var(--ink)] font-medium">API keys</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">1</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">5</td>
                <td className="px-4 py-3 text-center text-xs text-[var(--body)]">Unlimited</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Event retention</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Events are automatically deleted after your plan&apos;s retention period. For example, on the Free plan,
          events older than 7 days are deleted.
        </p>
        <Callout type="info" title="Retention is automatic">
          Retention is enforced at query time. Events older than your retention period won&apos;t appear in the
          dashboard or API responses, even if they haven&apos;t been physically deleted yet.
        </Callout>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Events per month</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          The events per month limit is a soft limit. If you exceed your limit, HookRelay will continue to capture
          events, but you&apos;ll receive a notification to upgrade your plan.
        </p>
        <p className="mt-3 text-sm text-[var(--body)] leading-relaxed">
          If you consistently exceed your limit, we may temporarily pause event capture until you upgrade.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Endpoint limits</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          If you try to create more endpoints than your plan allows, you&apos;ll receive an error.
          You&apos;ll need to delete existing endpoints or upgrade your plan.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Body size limit</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          HookRelay accepts request bodies up to 1MB. Larger payloads will be rejected with a 413 error.
          This limit applies to all plans.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Replay timeout</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Replays have a 10 second timeout. If the target URL doesn&apos;t respond within 10 seconds,
          the replay is marked as timed out. This limit applies to all plans.
        </p>
      </div>

      <div className="mt-8">
        <Callout type="tip" title="Need higher limits?">
          Contact us if you need higher limits than what the Team plan offers. We offer custom enterprise plans
          with unlimited everything.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Plans & Pricing",
            href: "/docs/billing",
            description: "Overview of all plans.",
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
