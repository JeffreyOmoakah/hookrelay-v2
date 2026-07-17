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
        <h2 className="text-lg font-semibold">Overview</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          GitHub can send webhooks for a wide variety of events: pushes, pull requests, issues, releases,
          deployments, and more. HookRelay lets you capture these events, inspect them, and replay them
          to your local server for testing.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Setup</h2>

        <Steps>
          <Step number={1} title="Create a HookRelay endpoint">
            <p>
              Go to your HookRelay dashboard and create a new endpoint called &quot;GitHub Webhooks&quot;.
            </p>
          </Step>

          <Step number={2} title="Add the webhook to your GitHub repository">
            <ol className="space-y-1.5 text-sm text-muted-foreground">
              <li>1. Go to your repository on GitHub</li>
              <li>2. Click <strong className="text-foreground">Settings → Webhooks</strong></li>
              <li>3. Click <strong className="text-foreground">&quot;Add webhook&quot;</strong></li>
              <li>4. Set <strong className="text-foreground">Payload URL</strong> to your HookRelay URL</li>
              <li>5. Set <strong className="text-foreground">Content type</strong> to <code className="rounded bg-secondary px-1 text-xs font-mono">application/json</code></li>
              <li>6. Choose which events to send (or select &quot;Send me everything&quot;)</li>
              <li>7. Click <strong className="text-foreground">&quot;Add webhook&quot;</strong></li>
            </ol>
          </Step>

          <Step number={3} title="Trigger a test event">
            <p>
              Push a commit to your repository, open a pull request, or create an issue.
              GitHub will send a webhook to your HookRelay endpoint.
            </p>
            <p className="mt-2">
              You can also use the <strong className="text-foreground">&quot;Recent Deliveries&quot;</strong> tab in your webhook settings
              to redeliver past events.
            </p>
          </Step>

          <Step number={4} title="Inspect and replay">
            <p>
              View the captured event in your HookRelay dashboard. You can:
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              <li>• Inspect the full payload and headers</li>
              <li>• Replay it to your local server</li>
              <li>• Mutate the payload to test different scenarios</li>
              <li>• Save edge cases as scenarios for CI testing</li>
            </ul>
          </Step>
        </Steps>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Common GitHub events</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-[#0c0c0c]">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Event</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">push</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Commit pushed to repository</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">pull_request</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Pull request opened, closed, merged, etc.</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">issues</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Issue opened, closed, labeled, etc.</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">release</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Release published</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">deployment</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">Deployment created</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-mono text-xs text-foreground">workflow_run</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">GitHub Actions workflow completed</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Testing CI/CD pipelines</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Use HookRelay to test your CI/CD pipeline locally. For example, if you have a GitHub Action
          that triggers on push events, you can:
        </p>
        <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li>1. Capture a real push event webhook</li>
          <li>2. Replay it to your local CI server</li>
          <li>3. Verify the pipeline runs correctly</li>
          <li>4. Mutate the payload to test different branches, tags, etc.</li>
          <li>5. Save as scenarios for regression testing</li>
        </ol>
        <Callout type="tip" title="Local CI testing">
          Tools like <code className="rounded bg-secondary px-1 text-xs font-mono">act</code> let you run GitHub Actions locally.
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
