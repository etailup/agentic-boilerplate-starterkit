export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-base-100">
      {/* Header skeleton */}
      <div className="navbar bg-base-200 border-b border-base-300">
        <div className="flex-1">
          <div className="h-8 w-32 bg-base-300 rounded animate-pulse" />
        </div>
        <div className="flex-none gap-2">
          <div className="h-8 w-20 bg-base-300 rounded animate-pulse" />
        </div>
      </div>

      {/* Content skeleton */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="h-8 w-48 bg-base-200 rounded animate-pulse mb-2" />
        <div className="h-4 w-72 bg-base-200 rounded animate-pulse mb-8" />

        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card bg-base-200">
              <div className="card-body">
                <div className="h-5 w-24 bg-base-300 rounded animate-pulse mb-2" />
                <div className="h-4 w-full bg-base-300 rounded animate-pulse" />
                <div className="h-4 w-3/4 bg-base-300 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
