import { PageHeader, Steps, Step, Callout, RelatedLinks } from "@/components/docs"

export default function GitHubIntegrationPage() {
  return (
    <div>
      <PageHeader
        title="GitHub Integration"
        description="Capture GitHub webhooks for push events, pull requests, issues, and more. Test your CI/CD pipelines locally."
        badge="Guide"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">Overview</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          GitHub can send webhooks for a wide variety of events: pushes, pull requests, issues, releases,
          deployments, and more. HookRelay lets you capture these events, inspect them, and replay them
          to your local server for testing.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Setup</h2>

        <Steps>
          <Step number={1} title="Create a HookRelay endpoint">
            <p>
              Go to your HookRelay dashboard and create a new endpoint called &quot;GitHub Webhooks&quot;.
            </p>
          </Step>

          <Step number={2} title="Add the webhook to your GitHub repository">
            <ol className="space-y-1.5 text-sm text-[var(--body)]">
              <li>1. Go to your repository on GitHub</li>
              <li>2. Click <strong className="text-[var(--ink)]">Settings → Webhooks</strong></li>
              <li>3. Click <strong className="text-[var(--ink)]">&quot;Add webhook&quot;</strong></li>
              <li>4. Set <strong className="text-[var(--ink)]">Payload URL</strong> to your HookRelay URL</li>
              <li>5. Set <strong className="text-[var(--ink)]">Content type</strong> to <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-xs font-mono">application/json</code></li>
              <li>6. Choose which events to send (or select &quot;Send me everything&quot;)</li>
              <li>7. Click <strong className="text-[var(--ink)]">&quot;Add webhook&quot;</strong></li>
            </ol>
          </Step>

          <Step number={3} title="Trigger a test event">
            <p>
              Push a commit to your repository, open a pull request, or create an issue.
              GitHub will send a webhook to your HookRelay endpoint.
            </p>
            <p className="mt-2">
              You can also use the <strong className="text-[var(--ink)]">&quot;Recent Deliveries&quot;</strong> tab in your webhook settings
              to redeliver past events.
            </p>
          </Step>

          <Step number={4} title="Inspect and replay">
            <p>
              View the captured event in your HookRelay dashboard. You can:
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--body)]">
              <li>• Inspect the full payload and headers</li>
              <li>• Replay it to your local server</li>
              <li>• Mutate the payload to test different scenarios</li>
              <li>• Save edge cases as scenarios for CI testing</li>
            </ul>
          </Step>
        </Steps>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Common GitHub events</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-[var(--hairline)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Event</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-[var(--body)]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">push</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Commit pushed to repository</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">pull_request</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Pull request opened, closed, merged, etc.</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">issues</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Issue opened, closed, labeled, etc.</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">release</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Release published</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">deployment</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">Deployment created</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-[var(--ink)]">workflow_run</td>
                <td className="px-4 py-2 text-xs text-[var(--body)]">GitHub Actions workflow completed</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Testing CI/CD pipelines</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Use HookRelay to test your CI/CD pipeline locally. For example, if you have a GitHub Action
          that triggers on push events, you can:
        </p>
        <ol className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li>1. Capture a real push event webhook</li>
          <li>2. Replay it to your local CI server</li>
          <li>3. Verify the pipeline runs correctly</li>
          <li>4. Mutate the payload to test different branches, tags, etc.</li>
          <li>5. Save as scenarios for regression testing</li>
        </ol>
        <Callout type="tip" title="Local CI testing">
          Tools like <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-xs font-mono">act</code> let you run GitHub Actions locally.
          Combine with HookRelay to replay real webhooks and test your pipelines end-to-end.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "Capture a Webhook",
            href: "/docs/getting-started/capture-webhook",
            description: "Learn how to capture webhooks from any service.",
          },
          {
            title: "CI Integration",
            href: "/docs/guides/ci-integration",
            description: "Run scenarios from your CI pipeline.",
          },
        ]}
      />
    </div>
  )
}
