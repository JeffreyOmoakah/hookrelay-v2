import { PageHeader, CodeBlock, Callout, RelatedLinks } from "@/components/docs"

export default function GitHubActionsPage() {
  return (
    <div>
      <PageHeader
        title="GitHub Actions"
        description="Complete example for running HookRelay scenarios from GitHub Actions workflows."
        badge="Guide"
      />

      <div className="mt-6">
        <h2 className="display-sm text-[var(--ink)]">Prerequisites</h2>
        <ul className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            A HookRelay account with at least one endpoint
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            At least one scenario saved for the endpoint
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            An API key (create one in Settings → API Keys)
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Step 1: Add API key to GitHub secrets</h2>
        <ol className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li>1. Go to your GitHub repository</li>
          <li>2. Click <strong className="text-[var(--ink)]">Settings → Secrets and variables → Actions</strong></li>
          <li>3. Click <strong className="text-[var(--ink)]">&quot;New repository secret&quot;</strong></li>
          <li>4. Name it <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">HOOKRELAY_API_KEY</code></li>
          <li>5. Paste your HookRelay API key as the value</li>
          <li>6. Click <strong className="text-[var(--ink)]">&quot;Add secret&quot;</strong></li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Step 2: Create the workflow</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          Create a workflow file at <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">.github/workflows/webhook-tests.yml</code>:
        </p>
        <CodeBlock
          code={`name: Webhook Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  webhook-tests:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Deploy to staging
        # Your deployment step here
        run: |
          echo "Deploying to staging..."
          # ./deploy.sh staging

      - name: Run HookRelay scenarios
        id: hookrelay
        run: |
          RESPONSE=$(curl -s -w "\\n%{http_code}" -X POST \\
            https://hookrelay.dev/api/v1/endpoints/\${{ secrets.HOOKRELAY_ENDPOINT_ID }}/run-all \\
            -H "Authorization: Bearer \${{ secrets.HOOKRELAY_API_KEY }}" \\
            -H "Content-Type: application/json" \\
            -d '{"target_url": "https://staging.myapp.com/webhooks"}')
          
          HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
          BODY=$(echo "$RESPONSE" | sed '$ d')
          
          echo "response=$BODY" >> $GITHUB_OUTPUT
          echo "http_code=$HTTP_CODE" >> $GITHUB_OUTPUT
          
          # Extract summary
          TOTAL=$(echo "$BODY" | jq -r '.summary.total')
          PASSED=$(echo "$BODY" | jq -r '.summary.passed')
          FAILED=$(echo "$BODY" | jq -r '.summary.failed')
          
          echo "total=$TOTAL" >> $GITHUB_OUTPUT
          echo "passed=$PASSED" >> $GITHUB_OUTPUT
          echo "failed=$FAILED" >> $GITHUB_OUTPUT
          
          # Fail if any scenarios failed
          if [ "$FAILED" -gt 0 ]; then
            echo "::error::HookRelay scenarios failed: $FAILED/$TOTAL"
            exit 1
          fi
          
          echo "✓ All $TOTAL HookRelay scenarios passed"

      - name: Print results
        if: always()
        run: |
          echo "## HookRelay Test Results" >> $GITHUB_STEP_SUMMARY
          echo "" >> $GITHUB_STEP_SUMMARY
          echo "- **Total:** \${{ steps.hookrelay.outputs.total }}" >> $GITHUB_STEP_SUMMARY
          echo "- **Passed:** \${{ steps.hookrelay.outputs.passed }}" >> $GITHUB_STEP_SUMMARY
          echo "- **Failed:** \${{ steps.hookrelay.outputs.failed }}" >> $GITHUB_STEP_SUMMARY`}
          language="yaml"
          filename=".github/workflows/webhook-tests.yml"
        />
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Step 3: Add endpoint ID secret</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          You also need to add your HookRelay endpoint ID as a secret:
        </p>
        <ol className="mt-3 space-y-2 text-sm text-[var(--body)]">
          <li>1. Go to your HookRelay dashboard</li>
          <li>2. Click on your endpoint</li>
          <li>3. Copy the endpoint ID from the URL (it&apos;s the UUID after <code className="rounded bg-[var(--canvas-soft-2)] px-1 text-xs font-mono">/endpoints/</code>)</li>
          <li>4. Add it as <code className="rounded bg-[var(--canvas-soft-2)] px-1.5 py-0.5 text-xs font-mono">HOOKRELAY_ENDPOINT_ID</code> in GitHub secrets</li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Understanding the workflow</h2>
        <ul className="mt-3 space-y-3 text-sm text-[var(--body)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Triggers</strong> — runs on pushes to main and pull requests</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Deploy step</strong> — replace with your actual deployment logic</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Run scenarios</strong> — calls the bulk run API and parses the response</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Fail on errors</strong> — exits with code 1 if any scenarios failed</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
            <span><strong className="text-[var(--ink)]">Summary</strong> — prints results to the GitHub Actions summary</span>
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <h2 className="display-sm text-[var(--ink)]">Advanced: Multiple endpoints</h2>
        <p className="mt-2 text-sm text-[var(--body)] leading-relaxed">
          If you have multiple endpoints, you can run scenarios for each one:
        </p>
        <CodeBlock
          code={`- name: Run all HookRelay scenarios
  run: |
    ENDPOINTS=("endpoint-id-1" "endpoint-id-2" "endpoint-id-3")
    
    for ENDPOINT_ID in "\${ENDPOINTS[@]}"; do
      echo "Running scenarios for endpoint $ENDPOINT_ID..."
      
      RESPONSE=$(curl -s -X POST \\
        https://hookrelay.dev/api/v1/endpoints/$ENDPOINT_ID/run-all \\
        -H "Authorization: Bearer \${{ secrets.HOOKRELAY_API_KEY }}" \\
        -H "Content-Type: application/json" \\
        -d '{"target_url": "https://staging.myapp.com/webhooks"}')
      
      FAILED=$(echo "$RESPONSE" | jq -r '.summary.failed')
      
      if [ "$FAILED" -gt 0 ]; then
        echo "::error::Endpoint $ENDPOINT_ID: $FAILED scenarios failed"
        exit 1
      fi
      
      echo "✓ Endpoint $ENDPOINT_ID: all scenarios passed"
    done`}
          language="bash"
        />
      </div>

      <div className="mt-8">
        <Callout type="tip" title="Parallel execution">
          For faster CI runs, you can use a matrix strategy to run scenarios for multiple endpoints in parallel.
        </Callout>
      </div>

      <RelatedLinks
        links={[
          {
            title: "CI Integration",
            href: "/docs/guides/ci-integration",
            description: "Overview of CI integration.",
          },
          {
            title: "Scenarios",
            href: "/docs/core-concepts/scenarios",
            description: "Understanding scenarios.",
          },
        ]}
      />
    </div>
  )
}
