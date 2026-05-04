export const CanvasLoading = () => (
  <div className="flex h-full flex-col gap-4 p-6 animate-pulse">
    {/* Header skeleton */}
    <div className="flex flex-col gap-2">
      <div className="h-5 w-56 rounded-md bg-gray-200 dark:bg-gray-700" />
      <div className="h-3.5 w-36 rounded-md bg-gray-100 dark:bg-gray-800" />
    </div>

    {/* Chart area skeleton */}
    <div className="flex-1 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/50">
      <div className="mb-4 h-3.5 w-32 rounded bg-gray-200 dark:bg-gray-700" />
      <div className="flex h-full max-h-56 items-end gap-3 pb-4">
        {[55, 80, 42, 90, 65, 75].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-sm bg-gray-200 dark:bg-gray-700"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>

    {/* Narrative skeleton */}
    <div className="flex flex-col gap-2">
      <div className="h-3.5 w-full rounded bg-gray-100 dark:bg-gray-800" />
      <div className="h-3.5 w-4/5 rounded bg-gray-100 dark:bg-gray-800" />
      <div className="h-3.5 w-2/3 rounded bg-gray-100 dark:bg-gray-800" />
    </div>

    {/* Toolbar skeleton */}
    <div className="flex gap-2">
      <div className="h-8 w-28 rounded-lg bg-gray-200 dark:bg-gray-700" />
      <div className="h-8 w-20 rounded-lg bg-gray-200 dark:bg-gray-700" />
    </div>
  </div>
)
