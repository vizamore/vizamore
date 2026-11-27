import { Skeleton } from "@vizamore/ui";

/** Shape-matched loading states (no spinners for page content). */
export function ToursGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading tours" className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-[3/4] rounded-lg sm:aspect-[4/3]" />
          <div className="hidden sm:block">
            <Skeleton className="mt-4 h-4 w-1/2" />
            <Skeleton className="mt-3 h-6 w-4/5" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageIntroSkeleton({ aside = false }: { aside?: boolean }) {
  return (
    <div role="status" aria-label="Loading" className="container-vz pb-12 pt-28 sm:pt-32 lg:pt-40">
      <div className={aside ? "grid gap-10 lg:grid-cols-[1.05fr_0.95fr]" : ""}>
        <div>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-6 h-14 w-4/5 rounded-lg" />
          <Skeleton className="mt-3 h-14 w-3/5 rounded-lg" />
          <Skeleton className="mt-6 h-5 w-full max-w-xl" />
          <Skeleton className="mt-2 h-5 w-2/3 max-w-md" />
        </div>
        {aside ? <Skeleton className="h-[420px] rounded-xl" /> : null}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="container-vz pb-16 pt-28 sm:pt-32 lg:pt-40">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="mt-6 h-14 w-3/4 rounded-lg" />
      <div className="mt-8 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="aspect-[16/10] rounded-xl" />
        <div className="grid gap-4">
          <Skeleton className="rounded-xl" />
          <Skeleton className="rounded-xl" />
        </div>
      </div>
      <div className="mt-10 grid gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div role="status" aria-label="Loading your account" className="container-vz pb-16 pt-28 sm:pt-32 lg:pt-36">
      <Skeleton className="h-12 w-72 rounded-lg" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full" />
      <div className="mt-10 grid gap-4">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
