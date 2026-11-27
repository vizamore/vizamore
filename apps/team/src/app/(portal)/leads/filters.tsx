"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { NativeSelect } from "@vizamore/ui";

/** Search and dropdown filters; everything lives in the URL so views can be shared. */
export function LeadsFilters({
  initial,
  services,
  staff,
  canSeeOthers,
}: {
  initial: { q: string; service: string; assigned: string };
  services: { value: string; label: string }[];
  staff: { value: string; label: string }[];
  canSeeOthers: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(initial.q);

  const update = (k: string, v: string) => {
    const next = new URLSearchParams(params.toString());
    if (v) next.set(k, v);
    else next.delete(k);
    next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  useEffect(() => {
    if (q === initial.q) return;
    const t = window.setTimeout(() => update("q", q.trim()), 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end">
      <label className="relative flex-1">
        <span className="mb-1.5 block text-sm font-semibold">Search</span>
        <Search aria-hidden className="pointer-events-none absolute bottom-3.5 left-4 size-5 text-ink-500" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Reference, destination, phone or customer"
          className="h-12 w-full rounded-sm border border-ink-400 bg-white pl-12 pr-10 outline-hidden focus:border-sky-500 focus:shadow-[0_0_0_2px_var(--color-sky-500)] [&::-webkit-search-cancel-button]:hidden"
        />
        {q ? (
          <button type="button" onClick={() => setQ("")} className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full text-ink-600 hover:bg-ink-100" aria-label="Clear search">
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
      </label>
      <NativeSelect label="Service" value={initial.service} onChange={(v) => update("service", v)} options={[{ value: "", label: "All services" }, ...services]} className="lg:w-52" />
      {canSeeOthers ? (
        <NativeSelect
          label="Assigned to"
          value={initial.assigned}
          onChange={(v) => update("assigned", v)}
          options={[{ value: "", label: "Anyone" }, { value: "me", label: "Me" }, { value: "none", label: "Unassigned" }, ...staff]}
          className="lg:w-56"
        />
      ) : null}
    </div>
  );
}
