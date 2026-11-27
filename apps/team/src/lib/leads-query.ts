import "server-only";
import type { Prisma } from "@vizamore/db";
import { LEAD_STATUSES, OPEN_STATUSES, SERVICES, type LeadStatus } from "@vizamore/core";
import type { StaffUser } from "@/lib/auth";

export type LeadFilters = { status: string; service: string; assigned: string; q: string; page: number };

export function parseLeadFilters(sp: Record<string, string | string[] | undefined>): LeadFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) ?? "";
  return {
    status: one("status") || "open",
    service: one("service"),
    assigned: one("assigned"),
    q: one("q").slice(0, 80),
    page: Math.max(1, Number(one("page")) || 1),
  };
}

/** Filters on top of the caller's scope (status handled separately for the tab counts). */
export function filterWhere(f: LeadFilters, user: StaffUser, withStatus = true): Prisma.LeadWhereInput {
  const and: Prisma.LeadWhereInput[] = [];
  if (withStatus) {
    if (f.status === "open") and.push({ status: { in: OPEN_STATUSES } });
    else if ((LEAD_STATUSES as readonly string[]).includes(f.status)) and.push({ status: f.status as LeadStatus });
  }
  if ((SERVICES as readonly string[]).includes(f.service)) and.push({ service: f.service as (typeof SERVICES)[number] });
  if (f.assigned === "me") and.push({ assignedToId: user.id });
  else if (f.assigned === "none") and.push({ assignedToId: null });
  else if (f.assigned) and.push({ assignedToId: f.assigned });
  if (f.q) {
    const q = f.q.trim();
    const digits = q.replace(/\D/g, "");
    and.push({
      OR: [
        { ref: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
        { destination: { contains: q, mode: "insensitive" } },
        ...(digits.length >= 4 ? [{ phoneE164: { contains: digits } }] : []),
        { customer: { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } },
      ],
    });
  }
  return and.length ? { AND: and } : {};
}

export function leadsHref(f: Partial<LeadFilters>, base: LeadFilters) {
  const merged = { ...base, ...f };
  const p = new URLSearchParams();
  if (merged.status && merged.status !== "open") p.set("status", merged.status);
  if (merged.service) p.set("service", merged.service);
  if (merged.assigned) p.set("assigned", merged.assigned);
  if (merged.q) p.set("q", merged.q);
  if (merged.page && merged.page > 1) p.set("page", String(merged.page));
  const s = p.toString();
  return `/leads${s ? `?${s}` : ""}`;
}
