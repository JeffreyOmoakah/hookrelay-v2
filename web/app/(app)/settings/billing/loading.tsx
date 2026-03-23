export default function BillingLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-24 animate-pulse rounded bg-secondary" />
        <div className="mt-2 h-4 w-48 animate-pulse rounded bg-secondary" />
      </div>
      <div className="h-32 animate-pulse rounded-lg border border-border bg-card" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-64 animate-pulse rounded-lg border border-border bg-card"
          />
        ))}
      </div>
    </div>
  )
}
