import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BoardStatus, cn, type BoardTone } from "@vizamore/ui";
import { STATUS_LABEL, type LeadStatus } from "@vizamore/core";

export const LEAD_TONE: Record<LeadStatus, BoardTone> = {
  NEW: "info",
  CONTACTED: "progress",
  QUOTED: "attention",
  IN_PROGRESS: "progress",
  COMPLETED: "success",
  CLOSED: "muted",
};

export function LeadStatusPill({ status }: { status: LeadStatus }) {
  return <BoardStatus label={STATUS_LABEL[status]} tone={LEAD_TONE[status]} />;
}

export function Card({ children, className, title, actions }: { children: ReactNode; className?: string; title?: ReactNode; actions?: ReactNode }) {
  return (
    <section className={cn("card p-5 sm:p-6", className)}>
      {title || actions ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title ? <h2 className="text-lg font-extrabold">{title}</h2> : <span />}
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="overflow-hidden" style={{ width: 110, height: 127 }} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/illustrations/chibi-096.webp" alt="" style={{ width: "1600%", maxWidth: "none", height: "auto" }} />
      </div>
      <h2 className="mt-4 text-xl font-extrabold">{title}</h2>
      {body ? <p className="mt-1.5 max-w-md text-ink-600">{body}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Pager({ page, pages, total, href }: { page: number; pages: number; total: number; href: (p: number) => string }) {
  if (pages <= 1) return <p className="mt-4 text-sm text-ink-600">{total} total</p>;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-3">
      <p className="text-sm text-ink-600">
        Page <span className="font-data">{page}</span> of <span className="font-data">{pages}</span> · {total} total
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className="inline-flex h-10 items-center gap-1 rounded-pill bg-white px-3 font-bold shadow-sm hover:bg-sky-50">
            <ChevronLeft aria-hidden className="size-4" /> Previous
          </Link>
        ) : null}
        {page < pages ? (
          <Link href={href(page + 1)} className="inline-flex h-10 items-center gap-1 rounded-pill bg-white px-3 font-bold shadow-sm hover:bg-sky-50">
            Next <ChevronRight aria-hidden className="size-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

export function Tabs({ items, current }: { items: { href: string; label: string; count?: number; key: string }[]; current: string }) {
  return (
    <nav aria-label="Filter" className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
      {items.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={current === t.key ? "page" : undefined}
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-2 rounded-pill px-4 text-[0.95rem] font-bold transition-colors",
            current === t.key ? "bg-deep text-snow" : "bg-white text-ink-700 shadow-sm hover:text-deep",
          )}
        >
          {t.label}
          {t.count !== undefined ? <span className={cn("font-data text-sm", current === t.key ? "text-sky-200" : "text-ink-500")}>{t.count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}

export function Dl({ rows }: { rows: { k: string; v: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
      {rows.map((r) => (
        <div key={r.k} className="contents">
          <dt className="text-sm font-bold text-ink-600">{r.k}</dt>
          <dd className="min-w-0 break-words">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}
