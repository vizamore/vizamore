import { Skeleton } from "@vizamore/ui";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="h-10 w-64 rounded-lg" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full" />
      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="card p-5">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-ink-100 py-3.5 last:border-0">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-7 w-24 rounded-sm" />
            </div>
          ))}
        </div>
        <div className="card p-5">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="mt-4 h-40 w-full" />
        </div>
      </div>
    </div>
  );
}
