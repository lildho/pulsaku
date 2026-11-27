/** Grey placeholder block for loading.tsx screens. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-surface-container ${className}`} aria-hidden />;
}

/** Generic page skeleton: heading, a row of cards and a list. */
export function PageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="flex flex-col gap-space-lg" role="status" aria-live="polite">
      <span className="sr-only">Memuat...</span>
      <div className="flex flex-col gap-space-xs">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="card flex flex-col gap-space-sm p-space-md">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    </div>
  );
}

/** loading.tsx body for customer list pages. */
export function CustomerPageLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-margin-mobile py-space-lg md:px-margin">
      <PageSkeleton />
    </div>
  );
}

/** loading.tsx body for admin list pages. */
export function AdminPageLoading() {
  return (
    <div className="p-margin">
      <PageSkeleton cards={4} />
    </div>
  );
}
