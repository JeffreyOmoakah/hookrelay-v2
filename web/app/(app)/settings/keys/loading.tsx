export default function KeysLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-32 animate-pulse rounded bg-secondary" />
          <div className="mt-2 h-4 w-56 animate-pulse rounded bg-secondary" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded bg-secondary" />
      </div>
      <div className="h-64 animate-pulse rounded-lg border border-border bg-card" />
    </div>
  )
}
