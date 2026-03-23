export default function EndpointLoading() {
  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <div className="w-[40%] min-w-[300px] border-r border-border p-4 space-y-3">
        <div className="h-6 w-20 animate-pulse rounded bg-secondary" />
        <div className="h-8 w-full animate-pulse rounded bg-secondary" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded border border-border bg-card"
          />
        ))}
      </div>
      <div className="flex flex-1 items-center justify-center">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    </div>
  )
}
