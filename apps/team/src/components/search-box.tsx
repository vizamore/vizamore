"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

/** Debounced search that writes ?q= to the URL. */
export function SearchBox({ placeholder, initial, label = "Search" }: { placeholder: string; initial: string; label?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(initial);
  useEffect(() => {
    if (q === initial) return;
    const t = window.setTimeout(() => {
      const next = new URLSearchParams(params.toString());
      if (q.trim()) next.set("q", q.trim());
      else next.delete("q");
      next.delete("page");
      router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
    }, 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  return (
    <label className="relative mb-4 block max-w-xl">
      <span className="sr-only">{label}</span>
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-500" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-pill border border-ink-300 bg-white pl-12 pr-10 outline-hidden focus:border-sky-500 focus:shadow-[0_0_0_2px_var(--color-sky-500)] [&::-webkit-search-cancel-button]:hidden"
      />
      {q ? (
        <button type="button" onClick={() => setQ("")} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-600 hover:bg-ink-100" aria-label="Clear search">
          <X aria-hidden className="size-4" />
        </button>
      ) : null}
    </label>
  );
}
